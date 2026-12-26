import { afterEach, describe, expect, it } from "vitest"
import {
  maskCredentialValue,
  PAYMENT_PROVIDERS,
  providerEnvNames,
  validateCredentialValue,
  type CredentialFieldDefinition,
} from "@/lib/payment-providers"
import {
  CREDENTIALS_KEY_ENV,
  CredentialVaultLockedError,
  openStoredCredential,
  sealCredential,
  vaultAvailable,
} from "@/lib/payment-credentials"

const KEY = "test-vault-key-that-is-long-enough-1234567890"
const previousKey = process.env[CREDENTIALS_KEY_ENV]

afterEach(() => {
  if (previousKey === undefined) delete process.env[CREDENTIALS_KEY_ENV]
  else process.env[CREDENTIALS_KEY_ENV] = previousKey
})

const secretField: CredentialFieldDefinition = {
  env: "CHAPA_SECRET_KEY",
  label: "Secret key",
  kind: "secret",
  help: "",
}
const webhookField: CredentialFieldDefinition = {
  env: "CHAPA_WEBHOOK_SECRET",
  label: "Webhook signing secret",
  kind: "secret",
  help: "",
}
const urlField: CredentialFieldDefinition = {
  env: "TELEBIRR_API_URL",
  label: "API base URL",
  kind: "url",
  help: "",
}
const textField: CredentialFieldDefinition = {
  env: "TELEBIRR_MERCHANT_ID",
  label: "Merchant ID",
  kind: "text",
  help: "",
}

describe("payment provider definitions", () => {
  it("defines a labelled field for every required and webhook variable", () => {
    for (const provider of PAYMENT_PROVIDERS) {
      const fieldEnvs = provider.fields.map((field) => field.env).sort()
      expect(fieldEnvs).toEqual([...providerEnvNames(provider)].sort())
    }
  })
})

describe("credential vault encryption", () => {
  it("reports locked until a long enough key is configured", () => {
    delete process.env[CREDENTIALS_KEY_ENV]
    expect(vaultAvailable()).toBe(false)
    expect(() => sealCredential("CHASECK-secret-value")).toThrow(CredentialVaultLockedError)

    process.env[CREDENTIALS_KEY_ENV] = "too-short"
    expect(vaultAvailable()).toBe(false)

    process.env[CREDENTIALS_KEY_ENV] = KEY
    expect(vaultAvailable()).toBe(true)
  })

  it("round-trips a sealed value without storing the plaintext", () => {
    process.env[CREDENTIALS_KEY_ENV] = KEY
    const sealed = sealCredential("CHASECK-live-secret-998877")
    expect(sealed.ciphertext).not.toContain("CHASECK")
    expect(sealed.ciphertext).not.toContain("998877")
    expect(openStoredCredential(sealed)).toBe("CHASECK-live-secret-998877")
  })

  it("uses a fresh IV for every seal", () => {
    process.env[CREDENTIALS_KEY_ENV] = KEY
    const first = sealCredential("same-value-for-both")
    const second = sealCredential("same-value-for-both")
    expect(first.iv).not.toBe(second.iv)
    expect(first.ciphertext).not.toBe(second.ciphertext)
  })

  it("refuses tampered rows and a rotated key", () => {
    process.env[CREDENTIALS_KEY_ENV] = KEY
    const sealed = sealCredential("telebirr-app-key-value")
    const tampered = { ...sealed, ciphertext: Buffer.from("tampered").toString("base64") }
    expect(openStoredCredential(tampered)).toBeNull()

    process.env[CREDENTIALS_KEY_ENV] = "another-test-vault-key-that-is-long-enough-000"
    expect(openStoredCredential(sealed)).toBeNull()
  })
})

describe("credential validation", () => {
  it("trims text values and rejects spaces or line breaks", () => {
    expect(validateCredentialValue(textField, "  104723  ")).toEqual({ ok: true, value: "104723" })
    expect(validateCredentialValue(textField, "104 723").ok).toBe(false)
    expect(validateCredentialValue(textField, "104723\n").ok).toBe(true)
    expect(validateCredentialValue(textField, "104\n723").ok).toBe(false)
    expect(validateCredentialValue(textField, "   ").ok).toBe(false)
    expect(validateCredentialValue(textField, 42).ok).toBe(false)
  })

  it("requires https gateway URLs without embedded credentials", () => {
    expect(validateCredentialValue(urlField, "https://api.telebirr.example/v1")).toEqual({
      ok: true,
      value: "https://api.telebirr.example/v1",
    })
    expect(validateCredentialValue(urlField, "http://api.telebirr.example").ok).toBe(false)
    expect(validateCredentialValue(urlField, "https://user:pass@api.telebirr.example").ok).toBe(false)
    expect(validateCredentialValue(urlField, "not-a-url").ok).toBe(false)
  })

  it("enforces minimum secret lengths", () => {
    expect(validateCredentialValue(secretField, "CHASECK-12345678").ok).toBe(true)
    expect(validateCredentialValue(secretField, "short").ok).toBe(false)
    expect(validateCredentialValue(webhookField, "fifteen-chars!!").ok).toBe(false)
    expect(validateCredentialValue(webhookField, "sixteen-chars!!!").ok).toBe(true)
  })
})

describe("credential masking", () => {
  it("shows only the last four characters of long values", () => {
    const masked = maskCredentialValue("CHASECK-live-secret-3f9a")
    expect(masked.endsWith("3f9a")).toBe(true)
    expect(masked).not.toContain("CHASECK")
    expect(masked).not.toContain("live")
  })

  it("hides short values completely", () => {
    expect(maskCredentialValue("short")).toBe("••••••••")
    expect(maskCredentialValue("12345678901")).toBe("••••••••")
  })
})
