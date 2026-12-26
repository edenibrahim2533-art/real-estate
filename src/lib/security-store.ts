import { createHash, randomBytes } from "node:crypto"
import { and, eq, isNull } from "drizzle-orm"
import { db } from "@/lib/db"
import * as tables from "@/lib/db/schema"
import { hashPassword } from "@/lib/password"
import { nowIso } from "@/lib/data-store"

const RESET_TTL_MS = 30 * 60 * 1000

function digestToken(token: string): string {
  return createHash("sha256").update(token).digest("hex")
}

/** Issues a single-use reset token; only its SHA-256 digest is stored. */
export async function createPasswordResetToken(userId: string): Promise<{ token: string; expiresAt: string }> {
  const token = randomBytes(32).toString("hex")
  const now = Date.now()
  const expiresAt = new Date(now + RESET_TTL_MS).toISOString()
  await db
    .update(tables.passwordResetTokens)
    .set({ usedAt: nowIso() })
    .where(and(eq(tables.passwordResetTokens.userId, userId), isNull(tables.passwordResetTokens.usedAt)))
  await db.insert(tables.passwordResetTokens).values({
    tokenHash: digestToken(token),
    userId,
    expiresAt,
    usedAt: null,
    createdAt: new Date(now).toISOString(),
  })
  return { token, expiresAt }
}

/** Returns the owning user id when the token is valid, unexpired and unused. */
export async function verifyPasswordResetToken(token: string): Promise<string | null> {
  if (!/^[a-f0-9]{64}$/.test(token)) return null
  const [row] = await db
    .select()
    .from(tables.passwordResetTokens)
    .where(eq(tables.passwordResetTokens.tokenHash, digestToken(token)))
    .limit(1)
  if (!row || row.usedAt || row.expiresAt <= nowIso()) return null
  return row.userId
}

/** Consumes the token and sets the new password in one step; returns false if invalid. */
export async function consumePasswordResetToken(token: string, newPassword: string): Promise<boolean> {
  const userId = await verifyPasswordResetToken(token)
  if (!userId) return false
  const now = nowIso()
  const passwordHash = await hashPassword(newPassword)
  await db.transaction(async (tx) => {
    await tx
      .update(tables.passwordResetTokens)
      .set({ usedAt: now })
      .where(eq(tables.passwordResetTokens.tokenHash, digestToken(token)))
    await tx.update(tables.users).set({ passwordHash }).where(eq(tables.users.id, userId))
    // Revoke existing sessions after a password change.
    await tx.delete(tables.sessions).where(eq(tables.sessions.userId, userId))
  })
  return true
}

export async function setUserPassword(userId: string, newPassword: string): Promise<void> {
  const passwordHash = await hashPassword(newPassword)
  await db.update(tables.users).set({ passwordHash }).where(eq(tables.users.id, userId))
}
