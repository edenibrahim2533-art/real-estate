import { NextResponse } from "next/server"
import { pool } from "@/lib/db"

export const dynamic = "force-dynamic"

const startedAt = Date.now()
const DB_TIMEOUT_MS = 3_000

/**
 * Public liveness probe for uptime monitoring (SLA ≥ 99.5%).
 * Returns 200 when the app and Postgres answer, 503 otherwise. No secrets or user data.
 */
export async function GET() {
  const checkedAt = new Date().toISOString()
  let database: { ok: boolean; latencyMs: number | null } = { ok: false, latencyMs: null }
  const t0 = Date.now()
  try {
    await Promise.race([
      pool.query("SELECT 1"),
      new Promise((_, reject) => setTimeout(() => reject(new Error("database timeout")), DB_TIMEOUT_MS)),
    ])
    database = { ok: true, latencyMs: Date.now() - t0 }
  } catch {
    database = { ok: false, latencyMs: null }
  }

  const ok = database.ok
  return NextResponse.json(
    {
      status: ok ? "ok" : "degraded",
      service: "ethioestate",
      version: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "dev",
      checkedAt,
      uptimeSec: Math.floor((Date.now() - startedAt) / 1000),
      database,
    },
    { status: ok ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  )
}
