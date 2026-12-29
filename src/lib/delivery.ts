/**
 * Outbound email and SMS delivery.
 *
 * Providers are configured purely through environment variables; when a provider is not
 * configured every function returns `{ delivered: false, reason: "not-configured" }` so
 * callers can fail closed (production) or fall back to the on-screen demo hand-off (dev).
 *
 * Email: Resend (`RESEND_API_KEY`, optional `EMAIL_FROM`).
 * SMS:   Africa's Talking (`AT_USERNAME`, `AT_API_KEY`, optional `AT_SENDER_ID`)
 *        or Twilio (`TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM`).
 */

import { sendSentSms, sentdmConfigured } from "@/lib/sentdm"

export interface DeliveryResult {
  delivered: boolean
  provider?: string
  error?: string
  /** Provider message id when the provider returns one (used for delivery tracking). */
  id?: string
}

const DEFAULT_FROM = "EthioEstate <onboarding@resend.dev>"
const ETHIOPIAN_PHONE = /^(\+?251|0)(9|7)\d{8}$/

export function emailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY)
}

export function smsConfigured(): boolean {
  return Boolean(
    sentdmConfigured() ||
      (process.env.AT_USERNAME && process.env.AT_API_KEY) ||
      (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_FROM),
  )
}

export function maskEmail(email: string): string {
  const [local, domain] = email.split("@")
  if (!domain) return "•••"
  const head = local.slice(0, Math.min(2, local.length))
  return `${head}•••@${domain}`
}

/** Normalises Ethiopian mobile numbers to E.164 (+251…); other input is left untouched. */
export function normalizePhone(phone: string): string {
  const trimmed = phone.replace(/[\s()-]/g, "")
  if (!ETHIOPIAN_PHONE.test(trimmed)) return trimmed.startsWith("+") ? trimmed : `+${trimmed}`
  const digits = trimmed.replace(/^\+?251/, "").replace(/^0/, "")
  return `+251${digits}`
}

function textToHtml(text: string): string {
  const escaped = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\n/g, "<br />")
  return `<div style="font-family:Arial,sans-serif;font-size:14px;line-height:1.6;color:#1f2933">${escaped}</div>`
}

export async function sendEmail(input: {
  to: string
  subject: string
  text: string
  html?: string
}): Promise<DeliveryResult> {
  const to = input.to.trim()
  if (!to || !to.includes("@")) return { delivered: false, error: "invalid-recipient" }
  if (!emailConfigured()) return { delivered: false, error: "not-configured" }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || DEFAULT_FROM,
        to: [to],
        subject: input.subject,
        text: input.text,
        html: input.html ?? textToHtml(input.text),
      }),
      signal: AbortSignal.timeout(8_000),
    })
    if (!response.ok) {
      return { delivered: false, provider: "resend", error: `HTTP ${response.status}` }
    }
    return { delivered: true, provider: "resend" }
  } catch (error) {
    return { delivered: false, provider: "resend", error: error instanceof Error ? error.message : "network-error" }
  }
}

export async function sendSms(input: { to: string; text: string }): Promise<DeliveryResult> {
  const to = normalizePhone(input.to.trim())
  if (!/^\+\d{9,15}$/.test(to)) return { delivered: false, error: "invalid-recipient" }
  if (!smsConfigured()) return { delivered: false, error: "not-configured" }

  // Sent.dm is the preferred SMS provider when SENTDM_API_KEY is set.
  if (sentdmConfigured()) {
    const result = await sendSentSms({ to, text: input.text })
    return { delivered: result.delivered, provider: "sentdm", error: result.error, id: result.id }
  }

  if (process.env.AT_USERNAME && process.env.AT_API_KEY) {
    try {
      const form = new URLSearchParams({
        username: process.env.AT_USERNAME,
        to,
        message: input.text,
      })
      if (process.env.AT_SENDER_ID) form.set("from", process.env.AT_SENDER_ID)
      const response = await fetch("https://api.africastalking.com/version1/messaging", {
        method: "POST",
        headers: {
          apiKey: process.env.AT_API_KEY,
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "application/json",
        },
        body: form.toString(),
        signal: AbortSignal.timeout(8_000),
      })
      if (!response.ok) return { delivered: false, provider: "africastalking", error: `HTTP ${response.status}` }
      return { delivered: true, provider: "africastalking" }
    } catch (error) {
      return { delivered: false, provider: "africastalking", error: error instanceof Error ? error.message : "network-error" }
    }
  }

  try {
    const accountSid = process.env.TWILIO_ACCOUNT_SID as string
    const auth = Buffer.from(`${accountSid}:${process.env.TWILIO_AUTH_TOKEN}`).toString("base64")
    const form = new URLSearchParams({ To: to, From: process.env.TWILIO_FROM as string, Body: input.text })
    const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`, {
      method: "POST",
      headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString(),
      signal: AbortSignal.timeout(8_000),
    })
    if (!response.ok) return { delivered: false, provider: "twilio", error: `HTTP ${response.status}` }
    return { delivered: true, provider: "twilio" }
  } catch (error) {
    return { delivered: false, provider: "twilio", error: error instanceof Error ? error.message : "network-error" }
  }
}
