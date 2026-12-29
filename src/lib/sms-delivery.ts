/**
 * Transactional SMS with delivery tracking (Sent.dm primary, legacy providers as fallback).
 * Server-only. Never import from a client component.
 */
import { createHash, randomInt, randomUUID, timingSafeEqual } from "node:crypto"
import { and, desc, eq, inArray, isNull } from "drizzle-orm"
import { db } from "@/lib/db"
import * as tables from "@/lib/db/schema"
import { normalizePhone, sendSms } from "@/lib/delivery"
import { sendSentSms, sentdmConfigured } from "@/lib/sentdm"
import { renderSmsTemplate, type SmsLanguage, type SmsTemplateKey } from "@/lib/sms-templates"

const OTP_TTL_MS = 5 * 60 * 1000
const OTP_MAX_ATTEMPTS = 5

export interface TransactionalSmsInput {
  to: string
  template: SmsTemplateKey
  lang?: SmsLanguage
  params?: Record<string, string | number | undefined | null>
  dedupeKey?: string
  sandbox?: boolean
}

export interface TransactionalSmsResult {
  delivered: boolean
  provider: string
  id?: string
  providerMessageId?: string
  status: string
  error?: string
  skipped?: "duplicate"
}

function nowIso(): string {
  return new Date().toISOString()
}

function maskPhone(phone: string | null | undefined): string {
  const value = (phone ?? "").trim()
  if (value.length < 4) return "•••"
  return `${"•".repeat(Math.max(0, value.length - 4))}${value.slice(-4)}`
}

export function maskSmsPhone(phone: string | null | undefined): string {
  return maskPhone(phone)
}

/** Sends a templated SMS and stores a delivery record. */
export async function sendTransactionalSms(input: TransactionalSmsInput): Promise<TransactionalSmsResult> {
  const lang: SmsLanguage = input.lang === "am" ? "am" : "en"
  const to = normalizePhone(input.to.trim())
  const body = renderSmsTemplate(input.template, lang, input.params)
  const now = nowIso()

  if (!/^\+\d{9,15}$/.test(to)) {
    return { delivered: false, provider: "none", status: "failed", error: "invalid-recipient" }
  }

  if (input.dedupeKey) {
    const existing = await db
      .select({ id: tables.smsMessages.id })
      .from(tables.smsMessages)
      .where(eq(tables.smsMessages.dedupeKey, input.dedupeKey))
      .limit(1)
    if (existing.length > 0) {
      return { delivered: false, provider: "sentdm", status: "skipped", skipped: "duplicate" }
    }
  }

  const id = `sms-${randomUUID().slice(0, 12)}`
  let provider = "sentdm"
  let delivered = false
  let providerMessageId: string | undefined
  let status = "queued"
  let error: string | undefined
  let sandbox = input.sandbox === true || process.env.SENTDM_SANDBOX === "true"

  if (sentdmConfigured()) {
    const result = await sendSentSms({ to, text: body, sandbox: input.sandbox })
    delivered = result.delivered
    providerMessageId = result.id
    status = result.delivered ? "sent" : "failed"
    error = result.error
    sandbox = result.sandbox === true
  } else {
    const legacy = await sendSms({ to, text: body })
    provider = legacy.provider ?? "none"
    delivered = legacy.delivered
    providerMessageId = legacy.id
    status = legacy.delivered ? "sent" : "failed"
    error = legacy.error
    sandbox = false
  }

  await db
    .insert(tables.smsMessages)
    .values({
      id,
      provider,
      providerMessageId: providerMessageId ?? null,
      toPhone: to,
      template: input.template,
      language: lang,
      body,
      status,
      error: error ?? null,
      dedupeKey: input.dedupeKey ?? null,
      sandbox,
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoNothing()

  return { delivered, provider, id, providerMessageId, status, error }
}

/** Looks up the user's phone and sends a templated SMS. Best effort; never throws. */
export async function sendUserSms(
  userId: string,
  template: SmsTemplateKey,
  params: Record<string, string | number | undefined | null>,
  options: { lang?: SmsLanguage; dedupeKey?: string } = {},
): Promise<TransactionalSmsResult | null> {
  try {
    const [user] = await db
      .select({ phone: tables.users.phone })
      .from(tables.users)
      .where(eq(tables.users.id, userId))
      .limit(1)
    if (!user?.phone) return null
    return await sendTransactionalSms({ to: user.phone, template, lang: options.lang, params, dedupeKey: options.dedupeKey })
  } catch {
    return null
  }
}

/* ------------------------------- webhook status ------------------------------- */

const EVENT_STATUS: Record<string, string> = {
  "message.delivered": "delivered",
  "message.read": "read",
  "message.failed": "failed",
  "message.filtered": "filtered",
  "message.blocked": "blocked",
  "message.routed": "routed",
  "message.sent": "sent",
  "message.charged": "charged",
  "message.scheduled": "scheduled",
  "message.cancelled": "cancelled",
}

/** Maps a Sent.dm event name to a tracked SMS status. */
export function sentEventStatus(event: string): string {
  return EVENT_STATUS[event] ?? event.replace(/^message\./, "") ?? "unknown"
}

function extractMessageId(payload: Record<string, unknown>): string | undefined {
  const data = (payload.data && typeof payload.data === "object" ? payload.data : payload) as Record<string, unknown>
  const candidate = data.message_id ?? data.messageId ?? data.id
  return typeof candidate === "string" && candidate.length > 0 ? candidate : undefined
}

/**
 * Applies a verified Sent.dm webhook event. Idempotent by `webhook-id`: a repeated
 * delivery returns `{ duplicate: true }` and changes nothing.
 */
export async function applySentWebhookEvent(input: {
  eventId: string
  event: string
  payload: Record<string, unknown>
}): Promise<{ duplicate: boolean; matched: boolean; status: string }> {
  const messageId = extractMessageId(input.payload)
  const status = sentEventStatus(input.event)

  const inserted = await db
    .insert(tables.smsWebhookEvents)
    .values({ id: input.eventId, event: input.event, messageId: messageId ?? null, createdAt: nowIso() })
    .onConflictDoNothing()
    .returning({ id: tables.smsWebhookEvents.id })
  if (inserted.length === 0) return { duplicate: true, matched: false, status }

  if (!messageId) return { duplicate: false, matched: false, status }

  const data = (input.payload.data && typeof input.payload.data === "object" ? input.payload.data : input.payload) as Record<string, unknown>
  const reason = typeof data.reason === "string" ? data.reason : typeof data.reason_code === "string" ? data.reason_code : null

  const updated = await db
    .update(tables.smsMessages)
    .set({ status, lastEvent: input.event, error: reason ?? undefined, updatedAt: nowIso() })
    .where(eq(tables.smsMessages.providerMessageId, messageId))
    .returning({ id: tables.smsMessages.id })

  return { duplicate: false, matched: updated.length > 0, status }
}

export async function listSmsMessages(limit = 50): Promise<Array<Record<string, unknown>>> {
  const rows = await db
    .select()
    .from(tables.smsMessages)
    .orderBy(desc(tables.smsMessages.createdAt))
    .limit(Math.min(Math.max(limit, 1), 200))
  return rows.map((row) => ({
    id: row.id,
    provider: row.provider,
    providerMessageId: row.providerMessageId,
    toPhone: maskPhone(row.toPhone),
    template: row.template,
    language: row.language,
    body: row.body,
    status: row.status,
    error: row.error,
    lastEvent: row.lastEvent,
    sandbox: row.sandbox,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  }))
}

/* ------------------------------ appointment reminders ------------------------------ */

function addDaysIso(days: number): string {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date.toISOString().slice(0, 10)
}

/**
 * Sends one SMS reminder for each pending/confirmed viewing scheduled for tomorrow.
 * Safe to call from the maintenance cron repeatedly: dedupe key is per appointment and date.
 */
export async function runAppointmentReminders(lang: SmsLanguage = "en"): Promise<{ reminded: number; failed: number }> {
  if (!sentdmConfigured() && !process.env.AT_USERNAME && !process.env.TWILIO_ACCOUNT_SID) {
    return { reminded: 0, failed: 0 }
  }
  const date = addDaysIso(1)
  const rows = await db
    .select()
    .from(tables.appointments)
    .where(and(eq(tables.appointments.date, date), inArray(tables.appointments.status, ["pending", "confirmed"])))
    .limit(200)

  let reminded = 0
  let failed = 0
  for (const appointment of rows) {
    if (!appointment.userPhone) continue
    const result = await sendTransactionalSms({
      to: appointment.userPhone,
      template: "appointment_reminder",
      lang,
      params: { property: appointment.propertyTitle, date: appointment.date, slot: appointment.timeSlot },
      dedupeKey: `appt-reminder:${appointment.id}:${appointment.date}`,
    })
    if (result.skipped === "duplicate") continue
    if (result.delivered) reminded += 1
    else failed += 1
  }
  return { reminded, failed }
}

/* --------------------------------- phone OTP --------------------------------- */

function hashOtp(code: string, phone: string): string {
  return createHash("sha256").update(`${code}:${normalizePhone(phone)}:${process.env.OTP_PEPPER ?? "ethioestate"}`).digest("hex")
}

export async function createPhoneOtp(
  user: { id: string; phone?: string | null },
  phoneInput: string | undefined,
  lang: SmsLanguage = "en",
): Promise<{ ok: boolean; error?: string; phoneMasked?: string; expiresAt?: string; delivery?: string }> {
  const phone = normalizePhone((phoneInput ?? user.phone ?? "").trim())
  if (!/^\+251(9|7)\d{8}$/.test(phone)) return { ok: false, error: "Use an Ethiopian mobile number (+251 9… or +251 7…)." }

  const code = String(randomInt(0, 1_000_000)).padStart(6, "0")
  const expiresAt = new Date(Date.now() + OTP_TTL_MS).toISOString()

  const result = await sendTransactionalSms({ to: phone, template: "otp", lang, params: { code } })
  if (!result.delivered) {
    const notConfigured = result.error === "not-configured"
    return {
      ok: false,
      error: notConfigured ? "SMS delivery is not configured for this deployment." : "Could not send the verification code. Try again.",
    }
  }

  await db.insert(tables.otpCodes).values({
    id: `otp-${randomUUID().slice(0, 12)}`,
    userId: user.id,
    phone,
    purpose: "phone_verify",
    codeHash: hashOtp(code, phone),
    expiresAt,
    attempts: 0,
    consumedAt: null,
    createdAt: nowIso(),
  })

  return { ok: true, phoneMasked: maskPhone(phone), expiresAt, delivery: result.provider }
}

export async function verifyPhoneOtp(userId: string, codeInput: string): Promise<{ ok: boolean; phone?: string; error?: string }> {
  const code = codeInput.replace(/\s+/g, "")
  if (!/^\d{6}$/.test(code)) return { ok: false, error: "Enter the 6-digit code." }

  const [record] = await db
    .select()
    .from(tables.otpCodes)
    .where(and(eq(tables.otpCodes.userId, userId), eq(tables.otpCodes.purpose, "phone_verify"), isNull(tables.otpCodes.consumedAt)))
    .orderBy(desc(tables.otpCodes.createdAt))
    .limit(1)
  if (!record) return { ok: false, error: "Request a new verification code." }
  if (Date.parse(record.expiresAt) < Date.now()) return { ok: false, error: "This code has expired. Request a new one." }
  if (record.attempts >= OTP_MAX_ATTEMPTS) return { ok: false, error: "Too many attempts. Request a new code." }

  const expected = Buffer.from(record.codeHash, "hex")
  const actual = Buffer.from(hashOtp(code, record.phone), "hex")
  const matches = expected.length === actual.length && timingSafeEqual(expected, actual)

  if (!matches) {
    await db
      .update(tables.otpCodes)
      .set({ attempts: record.attempts + 1 })
      .where(eq(tables.otpCodes.id, record.id))
    return { ok: false, error: "That code is not correct." }
  }

  await db
    .update(tables.otpCodes)
    .set({ consumedAt: nowIso() })
    .where(eq(tables.otpCodes.id, record.id))
  await db
    .update(tables.users)
    .set({ phone: record.phone })
    .where(eq(tables.users.id, userId))

  return { ok: true, phone: record.phone }
}
