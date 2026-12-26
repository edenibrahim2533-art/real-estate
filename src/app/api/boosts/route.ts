import { NextResponse } from "next/server"
import { apiError, requireApiUser } from "@/lib/api-helpers"
import { createBoost, expireBoosts, listBoosts, BOOST_TIERS, type BoostTier } from "@/lib/monetisation-store"

export async function GET(request: Request) {
  const auth = await requireApiUser(request)
  if (auth.response) return auth.response
  await expireBoosts()
  const boosts = auth.user.role === "admin" ? await listBoosts() : await listBoosts(auth.user.id)
  return NextResponse.json({ tiers: BOOST_TIERS, boosts })
}

export async function POST(request: Request) {
  const auth = await requireApiUser(request, ["owner", "agent", "admin"])
  if (auth.response) return auth.response
  const body = await request.json().catch(() => null)
  if (!body || typeof body !== "object") return apiError("Invalid request body.")
  const propertyId = typeof body.propertyId === "string" ? body.propertyId.trim() : ""
  const tier = body.tier as BoostTier
  const days = Number(body.days)
  if (!propertyId) return apiError("Choose a property to boost.")
  if (!BOOST_TIERS.some((item) => item.tier === tier)) return apiError("Choose a valid boost tier.")
  if (!Number.isFinite(days) || days < 1 || days > 60) return apiError("Boosts can run for 1–60 days.")
  try {
    const boost = await createBoost({ propertyId, tier, days }, auth.user)
    return NextResponse.json({ boost }, { status: 201 })
  } catch (error) {
    return apiError(error instanceof Error ? error.message : "Unable to create the boost.")
  }
}
