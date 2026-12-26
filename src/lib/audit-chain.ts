import { createHash } from "node:crypto"

export const AUDIT_GENESIS_HASH = "GENESIS"

export interface AuditHashInput {
  prevHash: string
  id: string
  actorId: string
  actorName: string
  action: string
  target: string
  detail?: unknown
  createdAt: string
}

/** Recursively sorts object keys so the digest is independent of JSON key order (jsonb reorders keys). */
export function canonicalize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalize)
  if (value && typeof value === "object") {
    const sorted: Record<string, unknown> = {}
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      sorted[key] = canonicalize((value as Record<string, unknown>)[key])
    }
    return sorted
  }
  return value
}

/** Deterministic SHA-256 digest over one audit record chained to its predecessor. */
export function auditHash(input: AuditHashInput): string {
  const payload = JSON.stringify([
    input.prevHash,
    input.id,
    input.actorId,
    input.actorName,
    input.action,
    input.target,
    canonicalize(input.detail ?? null),
    input.createdAt,
  ])
  return createHash("sha256").update(payload).digest("hex")
}
