/**
 * Sent.dm messaging provider (https://docs.sent.dm).
 *
 * REST v3 API: base URL https://api.sent.dm, API key in `x-api-key` (keys start with
 * `sntdm_live_`). Webhooks are signed Svix-style with `webhook-id`, `webhook-timestamp`
 * and `webhook-signature` headers over `${id}.${timestamp}.${rawBody}`.
 *
 * Credentials are read only from server environment variables. Never import this module
 * from a client component.
 */
import { createHmac, timingSafeEqual } from "node:crypto"

const DEFAULT_BASE_URL = "https://api.sent.dm"
const SIGNATURE_VERSION = "v1"
const TOLERANCE_SECONDS = 300

export interface SentConfig {
  apiKey: string
  baseUrl: string
  webhookSecret: string
  /** When true every send uses `sandbox: true` (dry run, no delivery, no charge). */
  forceSandbox: boolean
}

export function sentConfig(): SentConfig {
  return {
    apiKey: (process.env.SENTDM_API_KEY ?? "").trim(),
    baseUrl: (process.env.SENTDM_BASE_URL ?? DEFAULT_BASE_URL).replace(/\/+$/, ""),
    webhookSecret: (process.env.SENTDM_WEBHOOK_SECRET ?? "").trim(),
    forceSandbox: process.env.SENTDM_SANDBOX === "true",
  }
}

export function sentdmConfigured(): boolean {
  return Boolean(sentConfig().apiKey)
}

export function sentdmWebhookConfigured(): boolean {
  return Boolean(sentConfig().webhookSecret)
}

export interface SendSentSmsInput {
  to: string
  text: string
  sandbox?: boolean
}

export interface SendSentSmsResult {
  delivered: boolean
  provider: "sentdm"
  /** Sent message id from `data.recipients[0].message_id` (used for status tracking). */
  id?: string
  status?: string
  sandbox?: boolean
  error?: string
}

/**
 * Sends one SMS through `POST /v3/messages`.
 * A 202 response means Sent accepted the message. It does not confirm delivery.
 */
export async function sendSentSms(input: SendSentSmsInput): Promise<SendSentSmsResult> {
  const config = sentConfig()
  if (!config.apiKey) return { delivered: false, provider: "sentdm", error: "not-configured" }
  if (!/^\+\d{9,15}$/.test(input.to)) return { delivered: false, provider: "sentdm", error: "invalid-recipient" }

  const sandbox = input.sandbox === true || config.forceSandbox
  try {
    const response = await fetch(`${config.baseUrl}/v3/messages`, {
      method: "POST",
      headers: {
        "x-api-key": config.apiKey,
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({
        to: [input.to],
        channel: ["sms"],
        text: input.text,
        sandbox,
      }),
      signal: AbortSignal.timeout(10_000),
    })
    const parsed = (await response.json().catch(() => null)) as
      | {
          success?: boolean
          data?: {
            status?: string
            id?: string
            recipients?: Array<{ message_id?: string; id?: string; to?: string; channel?: string }>
          }
          error?: { message?: string }
        }
      | null
    if (!response.ok || !parsed?.success) {
      const message = parsed?.error?.message ?? `HTTP ${response.status}`
      return { delivered: false, provider: "sentdm", sandbox, error: message }
    }
    const recipient = parsed.data?.recipients?.[0]
    return {
      delivered: true,
      provider: "sentdm",
      id: recipient?.message_id ?? recipient?.id ?? parsed.data?.id,
      status: parsed.data?.status ?? "QUEUED",
      sandbox,
    }
  } catch (error) {
    return {
      delivered: false,
      provider: "sentdm",
      sandbox,
      error: error instanceof Error ? error.message : "network-error",
    }
  }
}

export interface SentWebhookInput {
  id?: string | null
  timestamp?: string | null
  signature?: string | null
  rawBody: Buffer | string
  secret?: string
  toleranceSeconds?: number
}

export type SentWebhookVerification = { valid: true } | { valid: false; reason: string }

/** Computes the `v1,<base64>` signature for a Sent.dm webhook delivery (Svix scheme). */
export function computeSentSignature(id: string, timestamp: string, rawBody: Buffer | string, secret: string): string {
  const keyMaterial = secret.startsWith("whsec_") ? secret.slice(6) : secret
  const key = Buffer.from(keyMaterial, "base64")
  const body = typeof rawBody === "string" ? rawBody : rawBody.toString("utf8")
  const digest = createHmac("sha256", key).update(`${id}.${timestamp}.${body}`, "utf8").digest("base64")
  return `${SIGNATURE_VERSION},${digest}`
}

function constantTimeEquals(a: string, b: string): boolean {
  const left = Buffer.from(a)
  const right = Buffer.from(b)
  if (left.length !== right.length) return false
  return timingSafeEqual(left, right)
}

/** Verifies the raw request body against the Sent.dm signature headers. */
export function verifySentWebhook(input: SentWebhookInput): SentWebhookVerification {
  const secret = input.secret ?? sentConfig().webhookSecret
  const { id, timestamp, signature, rawBody } = input
  if (!id || !timestamp || !signature) return { valid: false, reason: "missing signature headers" }
  if (!secret) return { valid: false, reason: "webhook secret not configured" }

  const ts = Number(timestamp)
  if (!Number.isFinite(ts)) return { valid: false, reason: "invalid timestamp" }
  const tolerance = input.toleranceSeconds ?? TOLERANCE_SECONDS
  const now = Math.floor(Date.now() / 1000)
  if (Math.abs(now - ts) > tolerance) return { valid: false, reason: "timestamp outside tolerance window" }

  const expected = computeSentSignature(id, timestamp, rawBody, secret)
  const matched = signature.split(" ").some((candidate) => constantTimeEquals(candidate.trim(), expected))
  return matched ? { valid: true } : { valid: false, reason: "signature mismatch" }
}

/** Verifies the API key against `GET /v3/me`. */
export async function checkSentAccount(): Promise<{ ok: boolean; detail?: string }> {
  const config = sentConfig()
  if (!config.apiKey) return { ok: false, detail: "not-configured" }
  try {
    const response = await fetch(`${config.baseUrl}/v3/me`, {
      headers: { "x-api-key": config.apiKey, accept: "application/json" },
      signal: AbortSignal.timeout(8_000),
    })
    return response.ok ? { ok: true } : { ok: false, detail: `HTTP ${response.status}` }
  } catch (error) {
    return { ok: false, detail: error instanceof Error ? error.message : "network-error" }
  }
}

/** Reads a message record from Sent (`GET /v3/messages/{id}`). */
export async function fetchSentMessage(messageId: string): Promise<{ ok: boolean; status?: string; detail?: string }> {
  const config = sentConfig()
  if (!config.apiKey) return { ok: false, detail: "not-configured" }
  try {
    const response = await fetch(`${config.baseUrl}/v3/messages/${encodeURIComponent(messageId)}`, {
      headers: { "x-api-key": config.apiKey, accept: "application/json" },
      signal: AbortSignal.timeout(8_000),
    })
    if (!response.ok) return { ok: false, detail: `HTTP ${response.status}` }
    const parsed = (await response.json().catch(() => null)) as { data?: { status?: string } } | null
    return { ok: true, status: parsed?.data?.status }
  } catch (error) {
    return { ok: false, detail: error instanceof Error ? error.message : "network-error" }
  }
}
