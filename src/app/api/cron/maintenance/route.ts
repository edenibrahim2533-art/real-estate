import { NextResponse } from "next/server"
import { flagStaleListings, pruneExpiredSessions } from "@/lib/data-store"
import { runLeaseReminders } from "@/lib/rental-store"
import { expireReservations } from "@/lib/finance-store"
import { expireBoosts } from "@/lib/monetisation-store"

/**
 * Scheduled housekeeping: proof-of-life flags, lease payment reminders,
 * reservation hold expiry, boost expiry and session pruning.
 * Protected by CRON_SECRET when configured (Vercel Cron sends it as a Bearer token).
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET
  if (secret) {
    const header = request.headers.get("authorization")
    if (header !== `Bearer ${secret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
  }
  const [stale, reminders, reservations, boosts] = await Promise.all([
    flagStaleListings(),
    runLeaseReminders(),
    expireReservations(),
    expireBoosts(),
  ])
  const sessions = await pruneExpiredSessions()
  return NextResponse.json({
    ok: true,
    ranAt: new Date().toISOString(),
    staleListings: stale.flagged,
    leaseReminders: reminders,
    expiredReservations: reservations,
    expiredBoosts: boosts,
    prunedSessions: sessions,
  })
}
