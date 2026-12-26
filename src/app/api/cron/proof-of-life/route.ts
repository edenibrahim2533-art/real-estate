import { NextResponse } from "next/server"
import { flagStaleListings, pruneExpiredSessions, releaseExpiredHolds, userFromRequest } from "@/lib/data-store"

async function authorize(request: Request): Promise<boolean> {
  const secret = process.env.CRON_SECRET
  if (secret) {
    const header = request.headers.get("authorization")
    if (header === `Bearer ${secret}`) return true
  }
  const user = await userFromRequest(request)
  return user?.role === "admin"
}

async function runSweep(request: Request) {
  if (!(await authorize(request))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }
  const [stale, holds, sessions] = await Promise.all([
    flagStaleListings(),
    releaseExpiredHolds(),
    pruneExpiredSessions(),
  ])
  return NextResponse.json({
    staleListingsFlagged: stale.flagged,
    propertyIds: stale.propertyIds,
    expiredHoldsReleased: holds.length,
    expiredSessionsRemoved: sessions,
    ranAt: new Date().toISOString(),
  })
}

export async function POST(request: Request) {
  return runSweep(request)
}

export async function GET(request: Request) {
  return runSweep(request)
}
