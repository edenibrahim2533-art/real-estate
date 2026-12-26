import { NextResponse } from "next/server"
import { apiError, requireApiUser } from "@/lib/api-helpers"
import { createAgentCheckin, listAgentCheckins } from "@/lib/agent-ops-store"

export async function GET(request: Request) {
  const auth = await requireApiUser(request, ["agent", "admin"])
  if (auth.response) return auth.response
  const checkins = await listAgentCheckins(auth.user.id, 25)
  return NextResponse.json({ checkins })
}

export async function POST(request: Request) {
  const auth = await requireApiUser(request, ["agent"])
  if (auth.response) return auth.response
  const body = await request.json().catch(() => null)
  if (!body || typeof body !== "object") return apiError("Invalid request body.")

  const lat = Number(body.lat)
  const lng = Number(body.lng)
  if (!Number.isFinite(lat) || Math.abs(lat) > 90 || !Number.isFinite(lng) || Math.abs(lng) > 180) {
    return apiError("A valid GPS position is required.")
  }
  const accuracyM = body.accuracyM === undefined ? null : Number(body.accuracyM)
  if (accuracyM !== null && (!Number.isFinite(accuracyM) || accuracyM < 0 || accuracyM > 10_000)) {
    return apiError("Invalid GPS accuracy.")
  }
  const checkin = await createAgentCheckin(
    auth.user.id,
    {
      lat,
      lng,
      accuracyM,
      propertyId: typeof body.propertyId === "string" ? body.propertyId.slice(0, 80) : null,
      kind: typeof body.kind === "string" && ["gps", "viewing", "arrival", "departure"].includes(body.kind) ? body.kind : "gps",
      note: typeof body.note === "string" ? body.note : "",
    },
    auth.user,
  )
  return NextResponse.json({ checkin }, { status: 201 })
}
