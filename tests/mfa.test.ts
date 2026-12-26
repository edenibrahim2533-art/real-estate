import { describe, expect, it } from "vitest"
import { base32Decode, generateRecoveryCodes, generateTotpSecret, hashRecoveryCode, otpauthUri, totpAt, verifyTotp } from "@/lib/mfa"

// RFC 6238 appendix B uses the ASCII secret "12345678901234567890".
const RFC_SECRET = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ"

describe("TOTP", () => {
  it("matches the RFC 6238 SHA-1 test vector (T=59s, 6 digits)", () => {
    expect(totpAt(RFC_SECRET, 1)).toBe("287082")
  })

  it("verifies a code inside the drift window and rejects a wrong one", () => {
    const now = 1_700_000_000_000
    const step = Math.floor(now / 1000 / 30)
    const code = totpAt(RFC_SECRET, step)
    expect(verifyTotp(RFC_SECRET, code, now)).toBe(true)
    expect(verifyTotp(RFC_SECRET, totpAt(RFC_SECRET, step + 1), now)).toBe(true)
    expect(verifyTotp(RFC_SECRET, "000000", now)).toBe(false)
    expect(verifyTotp(RFC_SECRET, "abcdef", now)).toBe(false)
  })

  it("generates distinct base32 secrets and decodes them", () => {
    const secret = generateTotpSecret()
    expect(secret).toMatch(/^[A-Z2-7]+$/)
    expect(base32Decode(secret).length).toBe(20)
    expect(generateTotpSecret()).not.toBe(secret)
  })

  it("builds an otpauth URI with the issuer, secret and parameters", () => {
    const uri = otpauthUri("buyer@demo.com", RFC_SECRET)
    expect(uri.startsWith("otpauth://totp/")).toBe(true)
    expect(uri).toContain(`secret=${RFC_SECRET}`)
    expect(uri).toContain("issuer=EthioEstate")
  })

  it("generates recovery codes that hash to stable digests", () => {
    const codes = generateRecoveryCodes(4)
    expect(codes).toHaveLength(4)
    expect(new Set(codes).size).toBe(4)
    expect(hashRecoveryCode(codes[0].toLowerCase())).toBe(hashRecoveryCode(codes[0]))
  })
})
