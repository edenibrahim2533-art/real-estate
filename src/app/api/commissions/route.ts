import { NextResponse } from "next/server"
import { apiError, requireApiUser } from "@/lib/api-helpers"
import { createCommissionSplit, listCommissionSplits, type CommissionParty } from "@/lib/finance-store"

export async function GET(request: Request) {
  const auth = await requireApiUser(request)
  if (auth.response) return auth.response
  const splits =
    auth.user.role === "admin"
      ? await listCommissionSplits()
      : await listCommissionSplits({ partyUserId: auth.user.id })
  return NextResponse.json({ splits })
}

export async function POST(request: Request) {
  const auth = await requireApiUser(request, ["admin"])
  if (auth.response) return auth.response
  const body = await request.json().catch(() => null)
  if (!body || typeof body !== "object") return apiError("Invalid request body.")
  const dealId = typeof body.dealId === "string" ? body.dealId.trim() : ""
  const propertyTitle = typeof body.propertyTitle === "string" ? body.propertyTitle.trim() : ""
  const salePriceEtb = Number(body.salePriceEtb)
  const commissionPercent = Number(body.commissionPercent)
  if (!dealId || !propertyTitle) return apiError("Deal reference and property title are required.")
  if (!Number.isFinite(salePriceEtb) || salePriceEtb <= 0) return apiError("Enter a valid sale price.")
  if (!Number.isFinite(commissionPercent) || commissionPercent <= 0 || commissionPercent > 25) {
    return apiError("Enter a commission rate between 0 and 25%.")
  }
  let parties: CommissionParty[] | undefined
  if (Array.isArray(body.parties)) {
    parties = body.parties
      .filter((party: unknown): party is Record<string, unknown> => Boolean(party) && typeof party === "object")
      .map((party) => ({
        role: typeof party.role === "string" ? party.role.slice(0, 40) : "party",
        name: typeof party.name === "string" ? party.name.slice(0, 80) : "Party",
        userId: typeof party.userId === "string" ? party.userId : null,
        percent: Number(party.percent),
      }))
    if (parties.some((party) => !Number.isFinite(party.percent) || party.percent < 0)) {
      return apiError("Each party needs a valid percentage.")
    }
    const total = parties.reduce((sum, party) => sum + party.percent, 0)
    if (Math.abs(total - 100) > 0.01) return apiError("Party percentages must add up to 100%.")
  }
  try {
    const split = await createCommissionSplit(
      {
        dealId,
        propertyId: typeof body.propertyId === "string" ? body.propertyId : null,
        propertyTitle,
        salePriceEtb,
        commissionPercent,
        parties,
      },
      auth.user,
    )
    return NextResponse.json({ split }, { status: 201 })
  } catch (error) {
    return apiError(error instanceof Error ? error.message : "Unable to create the commission split.")
  }
}
