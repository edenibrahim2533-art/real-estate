/**
 * Dependency-free payment gateway definitions shared by the server adapters and the
 * admin setup UI (via /api/payments). Keep this module free of Node/DB imports.
 */

export type PaymentProviderId = "telebirr" | "cbe_birr" | "chapa" | "santimpay"

export type CredentialFieldKind = "text" | "secret" | "url"

export interface CredentialFieldDefinition {
  env: string
  label: string
  kind: CredentialFieldKind
  help: string
}

export interface PaymentProviderDefinition {
  id: PaymentProviderId
  name: string
  requiredEnv: string[]
  webhookSecretEnv: string
  docs: string
  fields: CredentialFieldDefinition[]
}

export const PAYMENT_PROVIDERS: PaymentProviderDefinition[] = [
  {
    id: "telebirr",
    name: "Telebirr",
    requiredEnv: ["TELEBIRR_MERCHANT_ID", "TELEBIRR_APP_KEY", "TELEBIRR_API_URL"],
    webhookSecretEnv: "TELEBIRR_WEBHOOK_SECRET",
    docs: "Ethio Telecom Telebirr merchant API",
    fields: [
      { env: "TELEBIRR_MERCHANT_ID", label: "Merchant ID", kind: "text", help: "Merchant code from your Telebirr merchant account." },
      { env: "TELEBIRR_APP_KEY", label: "App key", kind: "secret", help: "App key Telebirr issued for signed merchant API calls." },
      { env: "TELEBIRR_API_URL", label: "API base URL", kind: "url", help: "HTTPS base URL of the Telebirr merchant gateway." },
      { env: "TELEBIRR_WEBHOOK_SECRET", label: "Webhook signing secret", kind: "secret", help: "Shared secret checked against the x-ee-signature header on incoming webhooks." },
    ],
  },
  {
    id: "cbe_birr",
    name: "CBE Birr",
    requiredEnv: ["CBE_BIRR_MERCHANT_ID", "CBE_BIRR_API_KEY", "CBE_BIRR_API_URL"],
    webhookSecretEnv: "CBE_BIRR_WEBHOOK_SECRET",
    docs: "Commercial Bank of Ethiopia CBE Birr merchant API",
    fields: [
      { env: "CBE_BIRR_MERCHANT_ID", label: "Merchant ID", kind: "text", help: "Merchant code from your CBE Birr merchant account." },
      { env: "CBE_BIRR_API_KEY", label: "API key", kind: "secret", help: "API key issued for CBE Birr merchant requests." },
      { env: "CBE_BIRR_API_URL", label: "API base URL", kind: "url", help: "HTTPS base URL of the CBE Birr merchant gateway." },
      { env: "CBE_BIRR_WEBHOOK_SECRET", label: "Webhook signing secret", kind: "secret", help: "Shared secret checked against the x-ee-signature header on incoming webhooks." },
    ],
  },
  {
    id: "chapa",
    name: "Chapa",
    requiredEnv: ["CHAPA_SECRET_KEY"],
    webhookSecretEnv: "CHAPA_WEBHOOK_SECRET",
    docs: "Chapa payment gateway (https://docs.chapa.co)",
    fields: [
      { env: "CHAPA_SECRET_KEY", label: "Secret key", kind: "secret", help: "Secret key from your Chapa dashboard, starting with CHASECK-." },
      { env: "CHAPA_WEBHOOK_SECRET", label: "Webhook signing secret", kind: "secret", help: "Secret configured for Chapa webhook callbacks." },
    ],
  },
  {
    id: "santimpay",
    name: "SantimPay",
    requiredEnv: ["SANTIMPAY_MERCHANT_ID", "SANTIMPAY_PRIVATE_KEY"],
    webhookSecretEnv: "SANTIMPAY_WEBHOOK_SECRET",
    docs: "SantimPay merchant API",
    fields: [
      { env: "SANTIMPAY_MERCHANT_ID", label: "Merchant ID", kind: "text", help: "Merchant code from your SantimPay merchant account." },
      { env: "SANTIMPAY_PRIVATE_KEY", label: "Private key", kind: "secret", help: "Private key SantimPay issued for signing requests." },
      { env: "SANTIMPAY_WEBHOOK_SECRET", label: "Webhook signing secret", kind: "secret", help: "Shared secret checked against the x-ee-signature header on incoming webhooks." },
    ],
  },
]

export function getProvider(id: string): PaymentProviderDefinition | undefined {
  return PAYMENT_PROVIDERS.find((provider) => provider.id === id)
}

export function providerEnvNames(provider: PaymentProviderDefinition): string[] {
  return [...provider.requiredEnv, provider.webhookSecretEnv]
}

/** Shows only the last four characters, and only for values long enough that the tail is not the secret. */
export function maskCredentialValue(value: string): string {
  const trimmed = value.trim()
  if (trimmed.length < 12) return "••••••••"
  return `••••••••${trimmed.slice(-4)}`
}

export type CredentialValidation = { ok: true; value: string } | { ok: false; error: string }

const CONTROL_OR_SPACE = /[\s\u0000-\u001f\u007f]/

export function validateCredentialValue(field: CredentialFieldDefinition, raw: unknown): CredentialValidation {
  if (typeof raw !== "string") return { ok: false, error: `${field.label} must be entered as text.` }
  const value = raw.trim()
  if (!value) return { ok: false, error: `Enter the ${field.label.toLowerCase()}.` }
  if (value.length > 512) return { ok: false, error: `${field.label} must be 512 characters or fewer.` }
  if (CONTROL_OR_SPACE.test(value)) return { ok: false, error: `${field.label} must not contain spaces or line breaks.` }

  if (field.kind === "url") {
    let parsed: URL
    try {
      parsed = new URL(value)
    } catch {
      return { ok: false, error: `${field.label} must be a full URL, for example https://api.example.com.` }
    }
    if (parsed.protocol !== "https:") return { ok: false, error: `${field.label} must start with https://.` }
    if (parsed.username || parsed.password) return { ok: false, error: `${field.label} must not include a username or password.` }
    if (value.length > 300) return { ok: false, error: `${field.label} must be 300 characters or fewer.` }
    return { ok: true, value }
  }

  if (field.kind === "secret") {
    const minLength = field.env.endsWith("_WEBHOOK_SECRET") ? 16 : 8
    if (value.length < minLength) {
      return { ok: false, error: `${field.label} looks too short — it must be at least ${minLength} characters.` }
    }
  }

  return { ok: true, value }
}
