import { NextResponse } from "next/server"
import { apiError, requireApiUser } from "@/lib/api-helpers"
import { createReferral, listReferrals, listReferralEvents } from "@/lib/agent-ops-store"

export async function GET(request: Request) {
  const auth = await requireApiUser(request)
  if (auth.response) return auth.response
  const url = new URL(request.url)
  if (auth.user.role === "admin" && url.searchParams.get("all") === "1") {
    return NextResponse.json({ referrals: await listReferrals(), events: await listReferralEvents() })
  }
  const referrals = await listReferrals(auth.user.id)
  return NextResponse.json({
    referrals,
    events: await listReferralEvents(referrals[0]?.code),
  })
}

export async function POST(request: Request) {
  const auth = await requireApiUser(request, ["agent", "owner", "admin"])
  if (auth.response) return auth.response
  const body = await request.json().catch(() => null)
  const label = typeof body?.label === "string" ? body.label : ""
  if (label.length > 80) return apiError("Label is too long.")
  const referral = await createReferral({ ownerUserId: auth.user.id, ownerName: auth.user.name, label })
  return NextResponse.json({ referral }, { status: 201 })
}
