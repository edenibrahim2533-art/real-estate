import { existsSync, readFileSync } from "node:fs"

for (const file of [".env.development.local", ".env.local", ".env"]) {
  if (!existsSync(file)) continue
  for (const line of readFileSync(file, "utf8").split("\n")) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/)
    if (!match) continue
    const key = match[1]
    let value = match[2].trim()
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1)
    }
    if (process.env[key] === undefined) process.env[key] = value
  }
}

/**
 * One-off maintenance: recomputes prev_hash/hash for every audit row in seq order.
 * Needed after the canonicalisation fix, and as a recovery tool if legacy rows were
 * inserted before the chain existed. Logs the number of rows re-chained.
 */
async function main() {
  const { pool } = await import("../src/lib/db")
  const { auditHash, AUDIT_GENESIS_HASH } = await import("../src/lib/audit-chain")
  const { rows } = await pool.query<{
    id: string
    seq: string
    actor_id: string
    actor_name: string
    action: string
    target: string
    detail: unknown
    created_at: string
  }>("SELECT id, seq, actor_id, actor_name, action, target, detail, created_at FROM audit_logs ORDER BY seq ASC NULLS LAST, created_at ASC, id ASC")

  let prevHash = AUDIT_GENESIS_HASH
  let previousSeq = 0
  for (const row of rows) {
    // Keep the chain contiguous even if seq has gaps.
    let seq = Number(row.seq)
    if (seq <= previousSeq) seq = previousSeq + 1
    const hash = auditHash({
      prevHash,
      id: row.id,
      actorId: row.actor_id,
      actorName: row.actor_name,
      action: row.action,
      target: row.target,
      detail: row.detail,
      createdAt: row.created_at,
    })
    await pool.query("UPDATE audit_logs SET seq = $1, prev_hash = $2, hash = $3 WHERE id = $4", [seq, prevHash, hash, row.id])
    prevHash = hash
    previousSeq = seq
  }
  console.log(`re-chained ${rows.length} audit rows`)
  await pool.end()
  process.exit(0)
}

main().catch((error) => {
  console.error("rechain failed", error)
  process.exit(1)
})
