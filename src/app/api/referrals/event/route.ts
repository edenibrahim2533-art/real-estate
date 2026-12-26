import { NextResponse } from "next/server"
import { apiError } from "@/lib/api-helpers"
import { recordReferralEvent } from "@/lib/agent-ops-store"
import { clientKey, rateLimit } from "@/lib/rate-limit"

/** Public click-tracking endpoint for referral links; throttled per IP. */
export async function POST(request: Request) {
  const limit = rateLimit(`ref-click:${clientKey(request)}`, 60, 60_000)
  if (!limit.ok) return apiError("Too many requests.", 429)
  const body = await request.json().catch(() => null)
  const code = typeof body?.code === "string" ? body.code.trim().toUpperCase() : ""
  if (!code) return apiError("Referral code is required.")
  const recorded = await recordReferralEvent(code, "click")
  return NextResponse.json({ recorded })
}
