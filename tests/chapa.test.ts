import { describe, expect, it } from "vitest"
import {
  buildChapaCheckoutPayload,
  chapaModeForKey,
  initializeChapaCheckout,
  isChapaCheckoutUrl,
  normalizeEthiopianPhone,
  parseChapaVerification,
  verifyChapaTransaction,
} from "@/lib/chapa"
import { normalizeOrigin, requestOrigin } from "@/lib/app-origin"

const TEST_KEY = "CHASECK_TEST-abcdef123456"
const LIVE_KEY = "CHASECK-abcdef123456"

const checkoutInput = {
  secretKey: TEST_KEY,
  reference: "wt-123",
  amountEtb: 250,
  email: "buyer@example.com",
  firstName: "Meron",
  lastName: "Tesfaye",
  phoneNumber: "+251 91 234 5678",
  callbackUrl: "https://app.example/api/payments/chapa/callback",
  returnUrl: "https://app.example/payments/return?reference=wt-123",
  title: "EthioEstate wallet top-up",
  description: "Payment wt-123",
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } })
}

function fakeFetch(handler: (url: string, init?: RequestInit) => Response | Promise<Response>) {
  const calls: Array<{ url: string; init?: RequestInit }> = []
  const impl = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url
    calls.push({ url, init })
    return handler(url, init)
  }) as typeof fetch
  return { impl, calls }
}

const expectation = { reference: "wt-123", amountEtb: 250, currency: "ETB", mode: "test" as const }

function verifyBody(data: Record<string, unknown> = {}) {
  return {
    message: "Payment details",
    status: "success",
    data: {
      status: "success",
      tx_ref: "wt-123",
      reference: "chp-ref",
      amount: 250,
      currency: "ETB",
      mode: "test",
      ...data,
    },
  }
}

describe("chapa checkout initialization", () => {
  it("derives test or live mode from the secret key prefix", () => {
    expect(chapaModeForKey(TEST_KEY)).toBe("test")
    expect(chapaModeForKey(LIVE_KEY)).toBe("live")
  })

  it("builds the hosted checkout payload with our tx_ref and URLs", () => {
    const payload = buildChapaCheckoutPayload(checkoutInput)
    expect(payload).toMatchObject({
      amount: "250",
      currency: "ETB",
      email: "buyer@example.com",
      first_name: "Meron",
      last_name: "Tesfaye",
      tx_ref: "wt-123",
      callback_url: "https://app.example/api/payments/chapa/callback",
      return_url: "https://app.example/payments/return?reference=wt-123",
      phone_number: "0912345678",
      customization: { title: "EthioEstate wallet top-up", description: "Payment wt-123" },
    })
  })

  it("omits phone numbers that are not in the 09/07 format Chapa accepts", () => {
    expect(buildChapaCheckoutPayload({ ...checkoutInput, phoneNumber: "12345" })).not.toHaveProperty("phone_number")
    expect(normalizeEthiopianPhone("251912345678")).toBe("0912345678")
    expect(normalizeEthiopianPhone("912345678")).toBe("0912345678")
    expect(normalizeEthiopianPhone("+251 71 234 5678")).toBe("0712345678")
    expect(normalizeEthiopianPhone(null)).toBeNull()
  })

  it("posts to Chapa with the bearer key and returns the checkout link", async () => {
    const { impl, calls } = fakeFetch(() =>
      jsonResponse({ message: "Hosted Link", status: "success", data: { checkout_url: "https://checkout.chapa.co/checkout/payment/abc" } }),
    )
    const result = await initializeChapaCheckout(checkoutInput, impl)
    expect(result).toEqual({ ok: true, checkoutUrl: "https://checkout.chapa.co/checkout/payment/abc" })
    expect(calls).toHaveLength(1)
    expect(calls[0].url).toBe("https://api.chapa.co/v1/transaction/initialize")
    expect(calls[0].init?.method).toBe("POST")
    expect(new Headers(calls[0].init?.headers).get("Authorization")).toBe(`Bearer ${TEST_KEY}`)
    expect(JSON.parse(String(calls[0].init?.body))).toMatchObject({ tx_ref: "wt-123", amount: "250" })
  })

  it("surfaces the gateway message when Chapa rejects the request", async () => {
    const { impl } = fakeFetch(() =>
      jsonResponse({ message: "Transaction reference has been used before", status: "failed" }, 400),
    )
    await expect(initializeChapaCheckout(checkoutInput, impl)).resolves.toEqual({
      ok: false,
      error: "Transaction reference has been used before",
    })
  })

  it("refuses a checkout link that does not point at chapa.co", async () => {
    const { impl } = fakeFetch(() =>
      jsonResponse({ status: "success", data: { checkout_url: "https://checkout.chapa.co.evil.example/pay" } }),
    )
    await expect(initializeChapaCheckout(checkoutInput, impl)).resolves.toEqual({
      ok: false,
      error: "Chapa returned an unexpected checkout link.",
    })
    expect(isChapaCheckoutUrl("https://checkout.chapa.co/checkout/payment/abc")).toBe(true)
    expect(isChapaCheckoutUrl("http://checkout.chapa.co/checkout/payment/abc")).toBe(false)
    expect(isChapaCheckoutUrl("javascript:alert(1)")).toBe(false)
  })

  it("reports a network failure without throwing", async () => {
    const impl = (async () => {
      throw new Error("socket hang up")
    }) as unknown as typeof fetch
    await expect(initializeChapaCheckout(checkoutInput, impl)).resolves.toMatchObject({ ok: false })
  })
})

describe("chapa verification", () => {
  it("accepts only a matching success", () => {
    expect(parseChapaVerification(verifyBody(), expectation)).toBe("paid")
    expect(parseChapaVerification(verifyBody({ amount: "250.00" }), expectation)).toBe("paid")
  })

  it("flags mismatched amount, currency, reference or key mode as a mismatch", () => {
    expect(parseChapaVerification(verifyBody({ amount: 249 }), expectation)).toBe("mismatch")
    expect(parseChapaVerification(verifyBody({ currency: "USD" }), expectation)).toBe("mismatch")
    expect(parseChapaVerification(verifyBody({ tx_ref: "wt-other" }), expectation)).toBe("mismatch")
    expect(parseChapaVerification(verifyBody({ mode: "live" }), expectation)).toBe("mismatch")
    expect(parseChapaVerification(verifyBody({ mode: undefined }), expectation)).toBe("mismatch")
  })

  it("treats failed, pending and malformed answers without ever marking paid", () => {
    expect(parseChapaVerification(verifyBody({ status: "failed" }), expectation)).toBe("failed")
    expect(parseChapaVerification(verifyBody({ status: "pending" }), expectation)).toBe("pending")
    expect(parseChapaVerification({ status: "failed", message: "Payment not paid yet" }, expectation)).toBe("pending")
    expect(parseChapaVerification(null, expectation)).toBe("pending")
  })

  it("verifies through the verify endpoint using the key mode", async () => {
    const { impl, calls } = fakeFetch(() => jsonResponse(verifyBody()))
    const result = await verifyChapaTransaction({ secretKey: TEST_KEY, reference: "wt-123", amountEtb: 250 }, impl)
    expect(result.outcome).toBe("paid")
    expect(result.detail).toMatchObject({ tx_ref: "wt-123", amount: 250, currency: "ETB", mode: "test" })
    expect(calls[0].url).toBe("https://api.chapa.co/v1/transaction/verify/wt-123")
    expect(new Headers(calls[0].init?.headers).get("Authorization")).toBe(`Bearer ${TEST_KEY}`)
  })

  it("rejects a test-mode payment verified with a live key", async () => {
    const { impl } = fakeFetch(() => jsonResponse(verifyBody()))
    await expect(verifyChapaTransaction({ secretKey: LIVE_KEY, reference: "wt-123", amountEtb: 250 }, impl)).resolves.toMatchObject({
      outcome: "mismatch",
    })
  })

  it("treats Chapa's unpaid 400 response as pending, not as an error", async () => {
    const { impl } = fakeFetch(() => jsonResponse({ message: "Payment not paid yet", status: "failed" }, 400))
    await expect(verifyChapaTransaction({ secretKey: TEST_KEY, reference: "wt-123", amountEtb: 250 }, impl)).resolves.toMatchObject({
      outcome: "pending",
    })
  })
})

describe("app origin resolution", () => {
  it("normalizes only http(s) origins without credentials", () => {
    expect(normalizeOrigin("https://preview.example/path?x=1")).toBe("https://preview.example")
    expect(normalizeOrigin("http://localhost:3000")).toBe("http://localhost:3000")
    expect(normalizeOrigin("ftp://preview.example")).toBeNull()
    expect(normalizeOrigin("https://user:pass@preview.example")).toBeNull()
    expect(normalizeOrigin("")).toBeNull()
  })

  it("prefers proxy headers, then local host defaults, then the request URL", () => {
    const forwarded = new Request("http://internal:3000/api/wallet/topup", {
      headers: { "x-forwarded-host": "ethio-preview.example", "x-forwarded-proto": "https" },
    })
    expect(requestOrigin(forwarded)).toBe("https://ethio-preview.example")

    const local = new Request("http://internal:3000/api/wallet/topup", { headers: { "x-forwarded-host": "localhost:3000" } })
    expect(requestOrigin(local)).toBe("http://localhost:3000")

    const plain = new Request("https://app.example/api/wallet/topup")
    expect(requestOrigin(plain)).toBe("https://app.example")
  })
})
