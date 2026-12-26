import { existsSync, readFileSync } from "node:fs"

// tsx does not load Next.js env files automatically, so pull them in before importing the db client.
for (const file of [".env.development.local", ".env.local", ".env"]) {
  if (!existsSync(file)) continue
  for (const line of readFileSync(file, "utf8").split("\n")) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/)
    if (!match) continue
    const key = match[1]
    let value = match[2].trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    if (process.env[key] === undefined) process.env[key] = value
  }
}

/**
 * Idempotent schema management. Every statement must be safe to re-run so the
 * same script can initialise a fresh Neon database or upgrade an existing one.
 */
const statements: string[] = [
  `CREATE TABLE IF NOT EXISTS leases (
    id text PRIMARY KEY,
    property_id text NOT NULL,
    property_title text NOT NULL,
    unit_label text NOT NULL,
    tenant_id text NOT NULL,
    tenant_name text NOT NULL,
    owner_id text NOT NULL,
    rent_etb bigint NOT NULL,
    deposit_etb bigint NOT NULL,
    start_date text NOT NULL,
    end_date text NOT NULL,
    status text NOT NULL DEFAULT 'active',
    created_at text NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS leases_tenant_idx ON leases (tenant_id, status)`,
]

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set")
  }
  const { pool } = await import("../src/lib/db")

  for (const statement of statements) {
    await pool.query(statement)
  }

  const { rows } = await pool.query<{ table_name: string }>(
    `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name`,
  )
  console.log(`migrate complete — ${rows.length} tables: ${rows.map((row) => row.table_name).join(", ")}`)
  await pool.end()
  process.exit(0)
}

main().catch((error) => {
  console.error("migrate failed", error)
  process.exit(1)
})
