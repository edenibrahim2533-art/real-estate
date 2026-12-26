import { createHash, createHmac, timingSafeEqual } from "node:crypto"
import { desc, eq } from "drizzle-orm"
import { db } from "@/lib/db"
import * as tables from "@/lib/db/schema"
import { createAudit, nextId, notify, nowIso } from "@/lib/data-store"
import { loadCredentialValues, type CredentialSource, type ResolvedCredential } from "@/lib/payment-credentials"
import {
  PAYMENT_PROVIDERS,
  getProvider,
  providerEnvNames,
  type CredentialFieldKind,
  type PaymentProviderDefinition,
  type PaymentProviderId,
} from "@/lib/payment-providers"

export { PAYMENT_PROVIDERS, getProvider }
export type { CredentialFieldKind, PaymentProviderDefinition, PaymentProviderId }

export interface ProviderFieldStatus {
  env: string
  label: string
  kind: CredentialFieldKind
  help: string
  configured: boolean
  source: CredentialSource
  hint: string | null
  updatedAt: string | null
  updatedBy: string | null
  unreadable: boolean
}

export interface ProviderStatus {
  id: PaymentProviderId
  name: string
  configured: boolean
  missingEnv: string[]
  docs: string
  fields: ProviderFieldStatus[]
}

function buildProviderStatus(
  provider: PaymentProviderDefinition,
  resolved: Map<string, ResolvedCredential>,
): ProviderStatus {
  const fields: ProviderFieldStatus[] = provider.fields.map((field) => {
    const entry = resolved.get(field.env)
    const configured = Boolean(entry?.value)
    return {
      env: field.env,
      label: field.label,
      kind: field.kind,
      help: field.help,
      configured,
      source: configured ? entry!.source : "missing",
      hint: entry?.hint ?? null,
      updatedAt: entry?.updatedAt ?? null,
      updatedBy: entry?.updatedBy ?? null,
      unreadable: entry?.unreadable ?? false,
    }
  })
  const missingEnv = fields.filter((field) => !field.configured).map((field) => field.env)
  return { id: provider.id, name: provider.name, configured: missingEnv.length === 0, missingEnv, docs: provider.docs, fields }
}

export async function providerStatus(provider: PaymentProviderDefinition): Promise<ProviderStatus> {
  return buildProviderStatus(provider, await loadCredentialValues(providerEnvNames(provider)))
}

export async function listProviderStatuses(): Promise<ProviderStatus[]> {
  const resolved = await loadCredentialValues(PAYMENT_PROVIDERS.flatMap(providerEnvNames))
  return PAYMENT_PROVIDERS.map((provider) => buildProviderStatus(provider, resolved))
}

export type PaymentIntentStatus = "pending" | "paid" | "failed" | "cancelled" | "blocked"

export interface PaymentIntent {
  id: string
  provider: string
  reference: string
  idempotencyKey: string
  userId: string
  amountEtb: number
  currency: string
  status: PaymentIntentStatus
  checkoutUrl?: string | null
  createdAt: string
  updatedAt: string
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
    status: row.status as PaymentIntentStatus,
    checkoutUrl: row.checkoutUrl,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  }
}

export function idempotencyKeyFor(reference: string, amountEtb: number): string {
  return createHash("sha256").update(`${reference}:${Math.round(amountEtb)}:ETB`).digest("hex")
}

export class PaymentBlockedError extends Error {
  missingEnv: string[]
  constructor(message: string, missingEnv: string[]) {
    super(message)
    this.name = "PaymentBlockedError"
    this.missingEnv = missingEnv
  }
}

/**
 * Creates (or returns the existing) payment intent for a reference.
 * Real checkout creation requires provider credentials — without them the intent is
 * recorded as `blocked` and the caller gets a PaymentBlockedError listing the missing variables.
 */
export async function createPaymentIntent(input: {
  provider: string
  reference: string
  userId: string
  amountEtb: number
}): Promise<PaymentIntent> {
  const provider = getProvider(input.provider)
  if (!provider) throw new Error("Choose a supported payment provider.")
  const amount = Math.round(input.amountEtb)
  if (!Number.isFinite(amount) || amount <= 0) throw new Error("Enter a valid amount in ETB.")
  const idempotencyKey = idempotencyKeyFor(input.reference, amount)
  const [existing] = await db
    .select()
    .from(tables.paymentIntents)
    .where(eq(tables.paymentIntents.idempotencyKey, idempotencyKey))
    .limit(1)
  if (existing) return toIntent(existing)

  const status = await providerStatus(provider)
  const timestamp = nowIso()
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
      status: status.configured ? "pending" : "blocked",
      checkoutUrl: null,
      webhookPayload: null,
      createdAt: timestamp,
      updatedAt: timestamp,
    })
    .returning()
  if (!status.configured) {
    throw new PaymentBlockedError(`${provider.name} is not connected yet — missing ${status.missingEnv.join(", ")}.`, status.missingEnv)
  }
  return toIntent(row)
}

export async function listPaymentIntents(userId?: string): Promise<PaymentIntent[]> {
  const rows = await db
    .select()
    .from(tables.paymentIntents)
    .where(userId ? eq(tables.paymentIntents.userId, userId) : undefined)
    .orderBy(desc(tables.paymentIntents.createdAt))
    .limit(100)
  return rows.map(toIntent)
}

/** HMAC-SHA256 webhook signature check; always false when no secret is configured. */
export async function verifyWebhookSignature(providerId: string, rawBody: string, signature: string | null): Promise<boolean> {
  const provider = getProvider(providerId)
  if (!provider || !signature) return false
  const resolved = await loadCredentialValues([provider.webhookSecretEnv])
  const secret = resolved.get(provider.webhookSecretEnv)?.value
  if (!secret) return false
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex")
  const provided = signature.replace(/^sha256=/, "")
  if (expected.length !== provided.length) return false
  return timingSafeEqual(Buffer.from(expected), Buffer.from(provided))
}

/** Applies a verified webhook payload to its intent; repeated deliveries are idempotent. */
export async function applyPaymentWebhook(
  providerId: string,
  payload: Record<string, unknown>,
): Promise<{ intent: PaymentIntent | undefined; applied: boolean }> {
  const reference = typeof payload.reference === "string" ? payload.reference : typeof payload.tx_ref === "string" ? payload.tx_ref : ""
  const outcome = typeof payload.status === "string" ? payload.status.toLowerCase() : ""
  if (!reference) return { intent: undefined, applied: false }
  const [intent] = await db
    .select()
    .from(tables.paymentIntents)
    .where(eq(tables.paymentIntents.reference, reference))
    .limit(1)
  if (!intent || intent.provider !== providerId) return { intent: undefined, applied: false }
  const nextStatus: PaymentIntentStatus = ["paid", "success", "successful", "completed"].includes(outcome)
    ? "paid"
    : ["failed", "error"].includes(outcome)
      ? "failed"
      : outcome === "cancelled"
        ? "cancelled"
        : intent.status as PaymentIntentStatus
  if (intent.status === nextStatus || intent.status === "paid") {
    return { intent: toIntent(intent), applied: false }
  }
  const timestamp = nowIso()
  const [updated] = await db
    .update(tables.paymentIntents)
    .set({ status: nextStatus, webhookPayload: payload, updatedAt: timestamp })
    .where(eq(tables.paymentIntents.id, intent.id))
    .returning()
  if (nextStatus === "paid") {
    await notify(intent.userId, "Payment confirmed", `Payment ${reference} of ETB ${Number(intent.amountEtb).toLocaleString()} was confirmed by ${getProvider(providerId)?.name ?? providerId}.`, "payment")
  }
  await createAudit(null, "payment.webhook_applied", reference, { provider: providerId, status: nextStatus, amountEtb: Number(intent.amountEtb) })
  return { intent: toIntent(updated), applied: true }
}
