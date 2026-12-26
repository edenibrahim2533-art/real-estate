import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto"
import { and, eq, inArray } from "drizzle-orm"
import { db } from "@/lib/db"
import * as tables from "@/lib/db/schema"
import { createAudit, nowIso, type UserRecord } from "@/lib/data-store"
import {
  maskCredentialValue,
  type CredentialFieldDefinition,
  type PaymentProviderDefinition,
} from "@/lib/payment-providers"

/**
 * Server-only vault for payment gateway credentials entered in the admin panel.
 * Values are sealed with AES-256-GCM using a key derived from the environment; the
 * plaintext is never returned to clients and only leaves the vault when a payment
 * intent is created or a webhook signature is verified.
 */

export const CREDENTIALS_KEY_ENV = "PAYMENT_CREDENTIALS_ENCRYPTION_KEY"
const MIN_KEY_LENGTH = 32

export class CredentialVaultLockedError extends Error {
  constructor() {
    super(
      `The credential vault is locked. Add ${CREDENTIALS_KEY_ENV} (at least ${MIN_KEY_LENGTH} characters) to the project environment to store gateway credentials.`,
    )
    this.name = "CredentialVaultLockedError"
  }
}

export function vaultAvailable(): boolean {
  return (process.env[CREDENTIALS_KEY_ENV] ?? "").trim().length >= MIN_KEY_LENGTH
}

function encryptionKey(): Buffer {
  const secret = (process.env[CREDENTIALS_KEY_ENV] ?? "").trim()
  if (secret.length < MIN_KEY_LENGTH) throw new CredentialVaultLockedError()
  return createHash("sha256").update(`ethioestate:payment-credentials:v1:${secret}`).digest()
}

export interface SealedCredential {
  ciphertext: string
  iv: string
  authTag: string
}

export function sealCredential(plaintext: string): SealedCredential {
  const iv = randomBytes(12)
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv)
  const ciphertext = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()])
  return {
    ciphertext: ciphertext.toString("base64"),
    iv: iv.toString("base64"),
    authTag: cipher.getAuthTag().toString("base64"),
  }
}

/** Returns null when the value cannot be decrypted (wrong key, rotated key or tampered row). */
export function openStoredCredential(sealed: SealedCredential): string | null {
  try {
    const decipher = createDecipheriv("aes-256-gcm", encryptionKey(), Buffer.from(sealed.iv, "base64"))
    decipher.setAuthTag(Buffer.from(sealed.authTag, "base64"))
    return Buffer.concat([decipher.update(Buffer.from(sealed.ciphertext, "base64")), decipher.final()]).toString("utf8")
  } catch {
    return null
  }
}

export type CredentialSource = "vault" | "environment" | "missing"

export interface ResolvedCredential {
  value: string | null
  source: CredentialSource
  hint: string | null
  updatedAt: string | null
  updatedBy: string | null
  unreadable: boolean
}

/**
 * Resolves environment variables for the gateway adapters: a vault entry wins over the
 * matching process env var. A vault row that cannot be decrypted is reported as
 * unreadable instead of silently falling back, so the admin can see and replace it.
 */
export async function loadCredentialValues(envNames: string[]): Promise<Map<string, ResolvedCredential>> {
  const resolved = new Map<string, ResolvedCredential>()
  const unique = [...new Set(envNames)]
  if (unique.length === 0) return resolved

  const rows = await db
    .select()
    .from(tables.paymentGatewayCredentials)
    .where(inArray(tables.paymentGatewayCredentials.envName, unique))
  const stored = new Map(rows.map((row) => [row.envName, row]))
  const keyReady = vaultAvailable()

  for (const envName of unique) {
    const row = stored.get(envName)
    if (row) {
      const value = keyReady
        ? openStoredCredential({ ciphertext: row.ciphertext, iv: row.iv, authTag: row.authTag })
        : null
      resolved.set(envName, {
        value,
        source: "vault",
        hint: row.hint,
        updatedAt: row.updatedAt,
        updatedBy: row.updatedBy,
        unreadable: value === null,
      })
      continue
    }
    const envValue = (process.env[envName] ?? "").trim()
    resolved.set(
      envName,
      envValue
        ? { value: envValue, source: "environment", hint: maskCredentialValue(envValue), updatedAt: null, updatedBy: null, unreadable: false }
        : { value: null, source: "missing", hint: null, updatedAt: null, updatedBy: null, unreadable: false },
    )
  }
  return resolved
}

export async function saveProviderCredentials(
  provider: PaymentProviderDefinition,
  entries: Array<{ field: CredentialFieldDefinition; value: string }>,
  actor: UserRecord,
): Promise<void> {
  const timestamp = nowIso()
  const sealed = entries.map(({ field, value }) => ({
    provider: provider.id,
    envName: field.env,
    ...sealCredential(value),
    hint: maskCredentialValue(value),
    updatedBy: actor.name,
    updatedAt: timestamp,
  }))

  await db.transaction(async (tx) => {
    for (const row of sealed) {
      await tx
        .insert(tables.paymentGatewayCredentials)
        .values(row)
        .onConflictDoUpdate({
          target: [tables.paymentGatewayCredentials.provider, tables.paymentGatewayCredentials.envName],
          set: {
            ciphertext: row.ciphertext,
            iv: row.iv,
            authTag: row.authTag,
            hint: row.hint,
            updatedBy: row.updatedBy,
            updatedAt: row.updatedAt,
          },
        })
    }
  })

  await createAudit(actor, "payment.credentials_saved", provider.id, {
    provider: provider.id,
    fields: entries.map((entry) => entry.field.env),
  })
}

export async function deleteProviderCredentials(
  providerId: string,
  envName: string | undefined,
  actor: UserRecord,
): Promise<number> {
  const scope = envName
    ? and(eq(tables.paymentGatewayCredentials.provider, providerId), eq(tables.paymentGatewayCredentials.envName, envName))
    : eq(tables.paymentGatewayCredentials.provider, providerId)
  const removed = await db
    .delete(tables.paymentGatewayCredentials)
    .where(scope)
    .returning({ envName: tables.paymentGatewayCredentials.envName })
  if (removed.length > 0) {
    await createAudit(actor, "payment.credentials_removed", providerId, {
      provider: providerId,
      fields: envName ? [envName] : removed.map((row) => row.envName),
    })
  }
  return removed.length
}
