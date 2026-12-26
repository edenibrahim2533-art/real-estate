import { describe, expect, it } from "vitest"
import { maskEmail, normalizePhone, sendEmail, sendSms } from "@/lib/delivery"
import { parseCurrency } from "@/lib/currency"

describe("delivery helpers", () => {
  it("normalises Ethiopian mobile numbers to E.164", () => {
    expect(normalizePhone("0911234567")).toBe("+251911234567")
    expect(normalizePhone("+251 911 234 567")).toBe("+251911234567")
    expect(normalizePhone("251911234567")).toBe("+251911234567")
    expect(normalizePhone("0712345678")).toBe("+251712345678")
  })

  it("keeps already-international numbers and rejects garbage later", async () => {
    expect(normalizePhone("+447700900123")).toBe("+447700900123")
    const result = await sendSms({ to: "not-a-number", text: "hello" })
    expect(result.delivered).toBe(false)
  })

  it("masks email addresses for the OTP hand-off", () => {
    expect(maskEmail("buyer@example.com")).toBe("bu•••@example.com")
    expect(maskEmail("a@b.co")).toBe("a•••@b.co")
    expect(maskEmail("broken")).toBe("•••")
  })

  it("fails closed without a configured email provider", async () => {
    const previous = process.env.RESEND_API_KEY
    delete process.env.RESEND_API_KEY
    const result = await sendEmail({ to: "buyer@example.com", subject: "Test", text: "Body" })
    expect(result).toEqual({ delivered: false, error: "not-configured" })
    if (previous !== undefined) process.env.RESEND_API_KEY = previous
  })

  it("parses the display currency preference", () => {
    expect(parseCurrency("USD")).toBe("USD")
    expect(parseCurrency("ETB")).toBe("ETB")
    expect(parseCurrency(undefined)).toBe("ETB")
    expect(parseCurrency("eur")).toBe("ETB")
  })
})
