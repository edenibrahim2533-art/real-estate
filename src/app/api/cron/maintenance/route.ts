import { NextResponse } from "next/server"
import { escalateUnansweredLeads, expireStaleListings, flagStaleListings, pruneExpiredSessions } from "@/lib/data-store"
import { runLeaseReminders } from "@/lib/rental-store"
import { expireReservations } from "@/lib/finance-store"
import { expireBoosts } from "@/lib/monetisation-store"
import { runDispatchEscalations } from "@/lib/dispatch-store"
import { runAppointmentReminders } from "@/lib/sms-delivery"

/**
 * Scheduled housekeeping: 14-day proof-of-life flags, 30-day freshness expiry,
 * lease payment reminders, reservation hold expiry, boost expiry, agent lead
 * fallback after the 24h contact SLA, and session pruning.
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
  const [stale, expiredListings, fallbacks, reminders, reservations, boosts] = await Promise.all([
    flagStaleListings(),
    expireStaleListings(),
    escalateUnansweredLeads(),
    runLeaseReminders(),
    expireReservations(),
    expireBoosts(),
  ])
  const sessions = await pruneExpiredSessions()
  const dispatch = await runDispatchEscalations()
  const smsReminders = await runAppointmentReminders().catch(() => ({ reminded: 0, failed: 0 }))
  return NextResponse.json({
    ok: true,
    ranAt: new Date().toISOString(),
    staleListings: stale.flagged,
    expiredListings: expiredListings.expired,
    escalatedLeads: fallbacks.escalated,
    dispatchEscalated: dispatch.escalated,
    dispatchExhausted: dispatch.exhausted,
    leaseReminders: reminders,
    expiredReservations: reservations,
    expiredBoosts: boosts,
    appointmentReminders: smsReminders,
    prunedSessions: sessions,
  })
}
