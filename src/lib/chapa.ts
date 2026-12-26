/**
 * Dependency-free Chapa gateway helpers shared by the payment store and its unit tests.
 * No env or DB imports: callers pass the secret key resolved from the credential vault.
 * Docs: https://docs.chapa.co (hosted checkout initialize + verify + signed webhooks).
 */

export const CHAPA_API_BASE = "https://api.chapa.co/v1"
const CHAPA_TIMEOUT_MS = 15_000

export type ChapaMode = "test" | "live"

/** Test keys carry TEST in their prefix (CHASECK_TEST-…); a live key cannot verify a test charge. */
export function chapaModeForKey(secretKey: string): ChapaMode {
  return secretKey.toUpperCase().includes("TEST") ? "test" : "live"
}

/** Hosted checkout only lives on chapa.co — any other link is treated as a bad gateway response. */
export function isChapaCheckoutUrl(value: unknown): value is string {
  if (typeof value !== "string") return false
  try {
    const url = new URL(value)
    return url.protocol === "https:" && (url.hostname === "chapa.co" || url.hostname.endsWith(".chapa.co"))
  } catch {
    return false
  }
}

/** Chapa accepts phone_number as 10 digits in 09xxxxxxxx or 07xxxxxxxx form; other shapes are omitted. */
export function normalizeEthiopianPhone(phone?: string | null): string | null {
  const digits = (phone ?? "").replace(/\D/g, "")
  if (!digits) return null
  let local = digits
  if (local.startsWith("251")) local = `0${local.slice(3)}`
  else if (local.length === 9 && /^[79]/.test(local)) local = `0${local}`
  return /^0[79]\d{8}$/.test(local) ? local : null
}

export interface ChapaCheckoutRequest {
  secretKey: string
  reference: string
  amountEtb: number
  currency?: string
  email: string
  firstName: string
  lastName: string
  phoneNumber?: string | null
  callbackUrl: string
  returnUrl: string
  title: string
  description: string
}

export function buildChapaCheckoutPayload(input: Omit<ChapaCheckoutRequest, "secretKey">): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    amount: String(Math.round(input.amountEtb)),
    currency: (input.currency ?? "ETB").toUpperCase(),
    email: input.email,
    first_name: input.firstName,
    last_name: input.lastName,
    tx_ref: input.reference,
    callback_url: input.callbackUrl,
    return_url: input.returnUrl,
    customization: { title: input.title, description: input.description },
  }
  const phone = normalizeEthiopianPhone(input.phoneNumber)
  if (phone) payload.phone_number = phone
  return payload
}

export interface ChapaCheckoutResult {
  ok: boolean
  checkoutUrl?: string
  error?: string
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null
}

function providerMessage(payload: unknown): string {
  const record = asRecord(payload)
  if (!record) return ""
  if (typeof record.message === "string" && record.message.trim()) return record.message.trim().slice(0, 200)
  return ""
}

export async function initializeChapaCheckout(
  input: ChapaCheckoutRequest,
  fetchImpl: typeof fetch = fetch,
): Promise<ChapaCheckoutResult> {
  const { secretKey, ...rest } = input
  let response: Response
  try {
    response = await fetchImpl(`${CHAPA_API_BASE}/transaction/initialize`, {
      method: "POST",
      headers: { Authorization: `Bearer ${secretKey}`, "Content-Type": "application/json" },
      body: JSON.stringify(buildChapaCheckoutPayload(rest)),
      cache: "no-store",
      signal: AbortSignal.timeout(CHAPA_TIMEOUT_MS),
    })
  } catch {
    return { ok: false, error: "Chapa could not be reached. Check the connection and try again." }
  }
  const body = asRecord(await response.json().catch(() => null))
  if (!response.ok || !body || body.status !== "success") {
    return { ok: false, error: providerMessage(body) || `Chapa rejected the checkout request (HTTP ${response.status}).` }
  }
  const checkoutUrl = asRecord(body.data)?.checkout_url
  if (!isChapaCheckoutUrl(checkoutUrl)) {
    return { ok: false, error: "Chapa returned an unexpected checkout link." }
  }
  return { ok: true, checkoutUrl }
}

export type ChapaVerificationOutcome = "paid" | "failed" | "pending" | "mismatch"

export interface ChapaVerificationExpectation {
  reference: string
  amountEtb: number
  currency: string
  mode: ChapaMode
}

/** Only a fully matching success counts as paid: status, tx_ref, currency, amount and key mode. */
export function parseChapaVerification(payload: unknown, expected: ChapaVerificationExpectation): ChapaVerificationOutcome {
  const body = asRecord(payload)
  if (!body || body.status !== "success") return "pending"
  const data = asRecord(body.data)
  if (!data) return "pending"
  const status = typeof data.status === "string" ? data.status.toLowerCase() : ""
  if (["failed", "cancelled", "canceled", "reversed"].includes(status)) return "failed"
  if (status !== "success") return "pending"
  const reference = typeof data.tx_ref === "string" ? data.tx_ref : ""
  const currency = typeof data.currency === "string" ? data.currency.toUpperCase() : ""
  const mode = typeof data.mode === "string" ? data.mode.toLowerCase() : ""
  const amount = Number(data.amount)
  if (reference !== expected.reference) return "mismatch"
  if (currency !== expected.currency.toUpperCase()) return "mismatch"
  if (!Number.isFinite(amount) || Math.round(amount) !== Math.round(expected.amountEtb)) return "mismatch"
  if (mode !== expected.mode) return "mismatch"
  return "paid"
}

export interface ChapaVerification {
  outcome: ChapaVerificationOutcome
  detail: Record<string, unknown> | null
}

const DETAIL_KEYS = ["status", "tx_ref", "reference", "amount", "currency", "mode", "payment_method", "updated_at"]

function pickDetail(data: Record<string, unknown>): Record<string, unknown> {
  const detail: Record<string, unknown> = {}
  for (const key of DETAIL_KEYS) {
    const value = data[key]
    if (typeof value === "string" || typeof value === "number") detail[key] = value
  }
  return detail
}

export async function verifyChapaTransaction(
  input: { secretKey: string; reference: string; amountEtb: number; currency?: string },
  fetchImpl: typeof fetch = fetch,
): Promise<ChapaVerification> {
  let response: Response
  try {
    response = await fetchImpl(`${CHAPA_API_BASE}/transaction/verify/${encodeURIComponent(input.reference)}`, {
      headers: { Authorization: `Bearer ${input.secretKey}` },
      cache: "no-store",
      signal: AbortSignal.timeout(CHAPA_TIMEOUT_MS),
    })
  } catch {
    return { outcome: "pending", detail: null }
  }
  const body = asRecord(await response.json().catch(() => null))
  const data = asRecord(body?.data)
  // Chapa answers 400/404 while the customer has not paid yet — that is pending, not an error.
  if (!response.ok) {
    const status = typeof data?.status === "string" ? data.status.toLowerCase() : ""
    return { outcome: status === "failed" ? "failed" : "pending", detail: data ? pickDetail(data) : null }
  }
  const outcome = parseChapaVerification(body, {
    reference: input.reference,
    amountEtb: input.amountEtb,
    currency: input.currency ?? "ETB",
    mode: chapaModeForKey(input.secretKey),
  })
  return { outcome, detail: data ? pickDetail(data) : null }
}
