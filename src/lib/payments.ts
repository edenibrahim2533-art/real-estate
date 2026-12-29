import { createHash, createHmac, timingSafeEqual } from "node:crypto"
import { and, desc, eq, ne } from "drizzle-orm"
import { db } from "@/lib/db"
import * as tables from "@/lib/db/schema"
import { createAudit, nextId, notify, nowIso } from "@/lib/data-store"
import { creditWalletInTransaction } from "@/lib/finance-store"
import { normalizeOrigin } from "@/lib/app-origin"
import {
  chapaModeForKey,
  initializeChapaCheckout,
  verifyChapaTransaction,
  type ChapaVerificationOutcome,
} from "@/lib/chapa"
import { loadCredentialValues } from "@/lib/payment-credentials"
import { sendUserSms } from "@/lib/sms-delivery"
import {
  getProvider,
  maskCredentialValue,
  PAYMENT_PROVIDERS,
  providerEnvNames,
  type PaymentProviderDefinition,
} from "@/lib/payment-providers"

export { getProvider } from "@/lib/payment-providers"

/**
 * Payment intents: idempotent records of a payment attempt with a gateway.
 * - Chapa intents initialize a hosted checkout on the gateway and store its `checkoutUrl`.
 * - Confirmation never trusts a browser redirect or an unsigned callback: the intent only turns
 *   `paid` after Chapa's verify endpoint matches status, tx_ref, amount, currency and key mode
 *   (or after a signed webhook triggers that same verify).
 * - A paid `wallet_topup` intent credits the owner's wallet inside the same transaction.
 */

export type PaymentIntentStatus = "pending" | "paid" | "failed" | "cancelled" | "blocked"
export type PaymentPurpose = "general" | "wallet_topup"

export interface PaymentIntent {
  id: string
  provider: string
  reference: string
  idempotencyKey: string
  userId: string
  amountEtb: number
  currency: string
  status: PaymentIntentStatus
  purpose: PaymentPurpose
  checkoutUrl: string | null
  createdAt: string
  updatedAt: string
}

export interface PaymentCustomer {
  email?: string | null
  name?: string | null
  phone?: string | null
}

export class PaymentBlockedError extends Error {
  readonly missingEnv: string[]
  constructor(message: string, missingEnv: string[]) {
    super(message)
    this.name = "PaymentBlockedError"
    this.missingEnv = missingEnv
  }
}

export class PaymentCheckoutError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "PaymentCheckoutError"
  }
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null
}

function firstString(...values: unknown[]): string {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) return value.trim()
  }
  return ""
}

function toIntent(row: typeof tables.paymentIntents.$inferSelect): PaymentIntent {
  return {
    id: row.id,
    provider: row.provider,
    reference: row.reference,
    idempotencyKey: row.idempotencyKey,
    userId: row.userId,
    amountEtb: Number(row.amountEtb),
    currency: row.currency,
    status: (row.status as PaymentIntentStatus) ?? "pending",
    purpose: row.purpose === "wallet_topup" ? "wallet_topup" : "general",
    checkoutUrl: row.checkoutUrl ?? null,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  }
}

function idempotencyKeyFor(reference: string, amountEtb: number) {
  return createHash("sha256").update(`${reference}:${amountEtb}:ETB`).digest("hex")
}

export async function listPaymentIntents(userId?: string): Promise<PaymentIntent[]> {
  const rows = userId
    ? await db
        .select()
        .from(tables.paymentIntents)
        .where(eq(tables.paymentIntents.userId, userId))
        .orderBy(desc(tables.paymentIntents.createdAt))
        .limit(50)
    : await db.select().from(tables.paymentIntents).orderBy(desc(tables.paymentIntents.createdAt)).limit(100)
  return rows.map(toIntent)
}

export async function findPaymentIntent(reference: string): Promise<PaymentIntent | undefined> {
  const [row] = await db.select().from(tables.paymentIntents).where(eq(tables.paymentIntents.reference, reference)).limit(1)
  return row ? toIntent(row) : undefined
}

/* -------------------------------------------------------------------------- */
/*                         provider status & credentials                      */
/* -------------------------------------------------------------------------- */

export interface ProviderStatus {
  id: string
  name: string
  docs: string
  configured: boolean
  /** Required fields only — `configured` additionally demands the webhook signing secret. */
  checkoutReady: boolean
  missingEnv: string[]
  missingCheckoutEnv: string[]
  webhookSecretConfigured: boolean
  fields: Array<{
    env: string
    label: string
    kind: "text" | "secret" | "url"
    help: string
    configured: boolean
    source: "vault" | "environment" | "missing"
    hint: string | null
    updatedAt: string | null
    updatedBy: string | null
    unreadable: boolean
  }>
}

export async function providerStatus(provider: PaymentProviderDefinition): Promise<ProviderStatus> {
  const resolved = await loadCredentialValues(providerEnvNames(provider))
  const fields = provider.fields.map((definition) => {
    const value = resolved.get(definition.env)
    const configured = Boolean(value?.value)
    return {
      env: definition.env,
      label: definition.label,
      kind: definition.kind,
      help: definition.help,
      configured,
      source: configured ? value!.source : ("missing" as const),
      hint: configured ? (definition.kind === "secret" ? maskCredentialValue(value!.value) : value!.value) : null,
      updatedAt: value?.updatedAt ?? null,
      updatedBy: value?.updatedBy ?? null,
      unreadable: Boolean(value?.unreadable),
    }
  })
  const missingEnv = fields.filter((field) => !field.configured).map((field) => field.env)
  const missingCheckoutEnv = fields
    .filter((field) => !field.configured && provider.requiredEnv.includes(field.env))
    .map((field) => field.env)
  return {
    id: provider.id,
    name: provider.name,
    docs: provider.docs,
    configured: missingEnv.length === 0,
    // Checkout only needs the required API credentials; the webhook secret unlocks signed callbacks.
    checkoutReady: missingCheckoutEnv.length === 0,
    missingEnv,
    missingCheckoutEnv,
    webhookSecretConfigured: fields.some((field) => field.env === provider.webhookSecretEnv && field.configured),
    fields,
  }
}

export async function listProviderStatuses(): Promise<ProviderStatus[]> {
  return Promise.all(PAYMENT_PROVIDERS.map(providerStatus))
}

/* -------------------------------------------------------------------------- */
/*                             intent lifecycle                               */
/* -------------------------------------------------------------------------- */

function mergePayload(existing: unknown, addition: Record<string, unknown>): Record<string, unknown> {
  return { ...(asRecord(existing) ?? {}), ...addition }
}

async function markCheckoutFailed(intentId: string, error: string) {
  const [row] = await db.select().from(tables.paymentIntents).where(eq(tables.paymentIntents.id, intentId)).limit(1)
  if (!row) return
  await db
    .update(tables.paymentIntents)
    .set({ status: "failed", webhookPayload: mergePayload(row.webhookPayload, { checkoutError: error }), updatedAt: nowIso() })
    .where(and(eq(tables.paymentIntents.id, intentId), eq(tables.paymentIntents.status, "pending")))
}

async function beginChapaCheckout(
  row: typeof tables.paymentIntents.$inferSelect,
  input: { amountEtb: number; customer?: PaymentCustomer; origin?: string | null },
): Promise<PaymentIntent> {
  const resolved = await loadCredentialValues(["CHAPA_SECRET_KEY"])
  const secretKey = resolved.get("CHAPA_SECRET_KEY")?.value
  if (!secretKey) {
    await markCheckoutFailed(row.id, "CHAPA_SECRET_KEY is not configured.")
    throw new PaymentBlockedError("Chapa checkout is not connected yet — missing CHAPA_SECRET_KEY.", ["CHAPA_SECRET_KEY"])
  }
  const origin = normalizeOrigin(input.origin)
  if (!origin) {
    await markCheckoutFailed(row.id, "The app origin could not be determined.")
    throw new PaymentCheckoutError("Unable to start the Chapa checkout because the app origin could not be determined.")
  }
  const [firstName = "", ...rest] = (input.customer?.name ?? "").trim().split(/\s+/)
  const email = (input.customer?.email ?? "").trim()
  if (!email) {
    await markCheckoutFailed(row.id, "A payer email address is required for Chapa.")
    throw new PaymentCheckoutError("Add an email address to your account before paying with Chapa.")
  }
  const amountEtb = Number(row.amountEtb)
  const result = await initializeChapaCheckout({
    secretKey,
    reference: row.reference,
    amountEtb,
    currency: row.currency || "ETB",
    email,
    firstName: firstName || "EthioEstate",
    lastName: rest.join(" ") || "Customer",
    phoneNumber: input.customer?.phone ?? null,
    callbackUrl: `${origin}/api/payments/chapa/callback`,
    returnUrl: `${origin}/payments/return?reference=${encodeURIComponent(row.reference)}`,
    title: row.purpose === "wallet_topup" ? "EthioEstate wallet top-up" : "EthioEstate payment",
    description: `Payment ${row.reference}`,
  })
  if (!result.ok) {
    await markCheckoutFailed(row.id, result.error)
    await createAudit(null, "payment.checkout_failed", row.reference, { provider: "chapa", error: result.error })
    throw new PaymentCheckoutError(`Chapa could not start the checkout: ${result.error}`)
  }
  const [updated] = await db
    .update(tables.paymentIntents)
    .set({ checkoutUrl: result.checkoutUrl, updatedAt: nowIso() })
    .where(eq(tables.paymentIntents.id, row.id))
    .returning()
  await createAudit(null, "payment.checkout_started", row.reference, {
    provider: "chapa",
    amountEtb,
    purpose: row.purpose,
    mode: chapaModeForKey(secretKey),
  })
  return toIntent(updated)
}

export async function createPaymentIntent(input: {
  provider: string
  reference: string
  userId: string
  amountEtb: number
  purpose?: PaymentPurpose
  customer?: PaymentCustomer
  origin?: string | null
}): Promise<PaymentIntent> {
  const provider = getProvider(input.provider)
  if (!provider) throw new Error("Choose a supported payment provider.")
  const amount = Math.round(input.amountEtb)
  if (!Number.isFinite(amount) || amount <= 0) throw new Error("Enter a valid amount in ETB.")
  const idempotencyKey = idempotencyKeyFor(input.reference, amount)
  const [existing] = await db.select().from(tables.paymentIntents).where(eq(tables.paymentIntents.idempotencyKey, idempotencyKey)).limit(1)
  if (existing) {
    const intent = toIntent(existing)
    if (intent.status === "paid" || intent.checkoutUrl) return intent
    // A pending Chapa intent without a link never reached checkout — a retry may initialize it.
    if (provider.id === "chapa" && intent.status === "pending" && existing.userId === input.userId) {
      return beginChapaCheckout(existing, { amountEtb: amount, customer: input.customer, origin: input.origin })
    }
    return intent
  }
  const [sameReference] = await db.select().from(tables.paymentIntents).where(eq(tables.paymentIntents.reference, input.reference)).limit(1)
  if (sameReference) throw new Error("This payment reference is already in use.")

  const status = await providerStatus(provider)
  const timestamp = nowIso()
  const purpose: PaymentPurpose = input.purpose === "wallet_topup" ? "wallet_topup" : "general"
  if (!status.checkoutReady) {
    await db.insert(tables.paymentIntents).values({
      id: nextId("pi"),
      provider: provider.id,
      reference: input.reference,
      idempotencyKey,
      userId: input.userId,
      amountEtb: amount,
      currency: "ETB",
      status: "blocked",
      purpose,
      checkoutUrl: null,
      webhookPayload: { blockedMissingEnv: status.missingCheckoutEnv },
      createdAt: timestamp,
      updatedAt: timestamp,
    })
    throw new PaymentBlockedError(
      `${provider.name} checkout is not connected yet — missing ${status.missingCheckoutEnv.join(", ")}.`,
      status.missingCheckoutEnv,
    )
  }
  const [row] = await db
    .insert(tables.paymentIntents)
    .values({
      id: nextId("pi"),
      provider: provider.id,
      reference: input.reference,
      idempotencyKey,
      userId: input.userId,
      amountEtb: amount,
      currency: "ETB",
      status: "pending",
      purpose,
      checkoutUrl: null,
      webhookPayload: null,
      createdAt: timestamp,
      updatedAt: timestamp,
    })
    .returning()
  if (provider.id === "chapa") {
    return beginChapaCheckout(row, { amountEtb: amount, customer: input.customer, origin: input.origin })
  }
  return toIntent(row)
}

async function markIntentPaid(
  intentId: string,
  payload: Record<string, unknown>,
): Promise<{ intent?: PaymentIntent; applied: boolean }> {
  const result = await db.transaction(async (tx) => {
    const [current] = await tx
      .select()
      .from(tables.paymentIntents)
      .where(eq(tables.paymentIntents.id, intentId))
      .limit(1)
      .for("update")
    if (!current) return { intent: undefined, applied: false }
    if (current.status === "paid") return { intent: toIntent(current), applied: false }
    const timestamp = nowIso()
    const [updated] = await tx
      .update(tables.paymentIntents)
      .set({
        status: "paid",
        webhookPayload: mergePayload(current.webhookPayload, { lastConfirmed: payload }),
        updatedAt: timestamp,
      })
      .where(eq(tables.paymentIntents.id, intentId))
      .returning()
    if (current.purpose === "wallet_topup") {
      const providerName = getProvider(current.provider)?.name ?? current.provider
      await creditWalletInTransaction(tx, current.userId, Number(current.amountEtb), {
        kind: "deposit",
        reference: current.reference,
        memo: `Wallet top-up via ${providerName}`,
      })
    }
    return { intent: toIntent(updated), applied: true }
  })
  if (result.applied && result.intent) {
    const intent = result.intent
    const providerName = getProvider(intent.provider)?.name ?? intent.provider
    await notify(
      intent.userId,
      intent.purpose === "wallet_topup" ? "Wallet top-up confirmed" : "Payment confirmed",
      intent.purpose === "wallet_topup"
        ? `${providerName} confirmed ETB ${intent.amountEtb.toLocaleString("en-US")} and added it to your wallet.`
        : `${providerName} confirmed your payment of ETB ${intent.amountEtb.toLocaleString("en-US")}.`,
      "payment",
    )
    await sendUserSms(
      intent.userId,
      intent.purpose === "wallet_topup" ? "wallet_topup_confirmed" : "payment_confirmed",
      { provider: providerName, amount: intent.amountEtb.toLocaleString("en-US") },
    ).catch(() => null)
    await createAudit(null, "payment.paid", intent.reference, {
      provider: intent.provider,
      amountEtb: intent.amountEtb,
      purpose: intent.purpose,
    })
  }
  return result
}

async function markIntentUnpaid(
  intentId: string,
  status: "failed" | "cancelled",
  payload: Record<string, unknown>,
): Promise<PaymentIntent | undefined> {
  const [row] = await db.select().from(tables.paymentIntents).where(eq(tables.paymentIntents.id, intentId)).limit(1)
  if (!row) return undefined
  if (row.status === "paid" || row.status === "failed" || row.status === "cancelled") return toIntent(row)
  const [updated] = await db
    .update(tables.paymentIntents)
    .set({
      status,
      webhookPayload: mergePayload(row.webhookPayload, { lastConfirmed: payload }),
      updatedAt: nowIso(),
    })
    .where(and(eq(tables.paymentIntents.id, intentId), ne(tables.paymentIntents.status, "paid")))
    .returning()
  return updated ? toIntent(updated) : toIntent(row)
}

/**
 * Reconciles a Chapa intent against Chapa's verify endpoint. Safe to call from the return page,
 * Chapa's server callback and the signed webhook — the state change is idempotent and the
 * gateway's answer (not the caller) decides the outcome.
 */
export async function syncChapaPayment(
  reference: string,
  options: { fetchImpl?: typeof fetch } = {},
): Promise<{ intent?: PaymentIntent; applied: boolean }> {
  const [row] = await db.select().from(tables.paymentIntents).where(eq(tables.paymentIntents.reference, reference)).limit(1)
  if (!row || row.provider !== "chapa") return { intent: row ? toIntent(row) : undefined, applied: false }
  if (row.status === "paid" || row.status === "failed" || row.status === "cancelled") {
    return { intent: toIntent(row), applied: false }
  }
  const resolved = await loadCredentialValues(["CHAPA_SECRET_KEY"])
  const secretKey = resolved.get("CHAPA_SECRET_KEY")?.value
  if (!secretKey) return { intent: toIntent(row), applied: false }
  const verification = await verifyChapaTransaction(
    { secretKey, reference: row.reference, amountEtb: Number(row.amountEtb), currency: row.currency },
    options.fetchImpl,
  )
  const outcome: ChapaVerificationOutcome = verification.outcome
  if (outcome === "paid") {
    const result = await markIntentPaid(row.id, verification.detail ?? {})
    return { intent: result.intent ?? toIntent(row), applied: result.applied }
  }
  if (outcome === "failed") {
    const updated = await markIntentUnpaid(row.id, "failed", verification.detail ?? {})
    return { intent: updated ?? toIntent(row), applied: false }
  }
  if (outcome === "mismatch") {
    await createAudit(null, "payment.verify_mismatch", row.reference, {
      provider: "chapa",
      detail: verification.detail ?? null,
    })
  }
  return { intent: toIntent(row), applied: false }
}

/* -------------------------------------------------------------------------- */
/*                          signed webhook handling                           */
/* -------------------------------------------------------------------------- */

export async function verifyWebhookSignature(
  providerId: string,
  rawBody: string,
  signature: string | null,
): Promise<boolean> {
  const provider = getProvider(providerId)
  if (!provider || !signature) return false
  const resolved = await loadCredentialValues([provider.webhookSecretEnv])
  const secret = resolved.get(provider.webhookSecretEnv)?.value
  if (!secret) return false
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex")
  const provided = signature.replace(/^sha256=/i, "").trim().toLowerCase()
  if (!/^[0-9a-f]{64}$/.test(provided)) return false
  return timingSafeEqual(Buffer.from(expected, "hex"), Buffer.from(provided, "hex"))
}

export function chapaReferenceFromPayload(payload: Record<string, unknown>): string {
  const data = asRecord(payload.data) ?? {}
  return firstString(payload.tx_ref, payload.reference, data.tx_ref, data.reference)
}

/**
 * Generic provider webhook applier. Chapa payloads are delegated to `syncChapaPayment` so a
 * webhook can only ever trigger the authoritative verify call, never mark an intent paid by itself.
 */
export async function applyPaymentWebhook(
  providerId: string,
  payload: Record<string, unknown>,
): Promise<{ intent?: PaymentIntent; applied: boolean }> {
  if (providerId === "chapa") {
    const reference = chapaReferenceFromPayload(payload)
    if (!reference) return { applied: false }
    return syncChapaPayment(reference)
  }
  const data = asRecord(payload.data) ?? payload
  const reference = firstString(payload.reference, payload.tx_ref, data.reference, data.tx_ref)
  const outcome = firstString(payload.status, data.status).toLowerCase()
  if (!reference || !["paid", "success", "completed", "failed", "cancelled", "canceled"].includes(outcome)) {
    return { applied: false }
  }
  const [row] = await db.select().from(tables.paymentIntents).where(eq(tables.paymentIntents.reference, reference)).limit(1)
  if (!row) return { applied: false }
  const intent = toIntent(row)
  const paid = ["paid", "success", "completed"].includes(outcome)
  if (paid) {
    const paidAmount = Number(firstString(data.amount, payload.amount))
    if (Number.isFinite(paidAmount) && paidAmount > 0 && Math.round(paidAmount) !== intent.amountEtb) {
      await createAudit(null, "payment.amount_mismatch", reference, { provider: providerId, expected: intent.amountEtb, received: paidAmount })
      return { intent, applied: false }
    }
    return markIntentPaid(row.id, payload)
  }
  const updated = await markIntentUnpaid(row.id, "failed", payload)
  return { intent: updated ?? intent, applied: false }
}
