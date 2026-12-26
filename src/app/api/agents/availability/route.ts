import { NextResponse } from "next/server"
import { apiError, requireApiUser } from "@/lib/api-helpers"
import { getAgentAvailability, listAvailableAgents, setAgentAvailability, type AvailabilityStatus } from "@/lib/agent-ops-store"

export async function GET(request: Request) {
  const auth = await requireApiUser(request)
  if (auth.response) return auth.response
  const url = new URL(request.url)
  if (url.searchParams.get("available") === "1") {
    const agents = await listAvailableAgents({
      area: url.searchParams.get("area") ?? undefined,
      propertyLat: url.searchParams.get("lat") ? Number(url.searchParams.get("lat")) : undefined,
      propertyLng: url.searchParams.get("lng") ? Number(url.searchParams.get("lng")) : undefined,
    })
    return NextResponse.json({ agents })
  }
  const availability = await getAgentAvailability(auth.user.id)
  return NextResponse.json({
    availability: availability ?? { userId: auth.user.id, status: "offline", areas: [], updatedAt: new Date().toISOString() },
  })
}

export async function PUT(request: Request) {
  const auth = await requireApiUser(request, ["agent", "admin"])
  if (auth.response) return auth.response
  const body = await request.json().catch(() => null)
  if (!body || typeof body !== "object") return apiError("Invalid request body.")
  const status = body.status as AvailabilityStatus
  if (!["available", "busy", "offline"].includes(status)) return apiError("Choose available, busy or offline.")
  const areas = Array.isArray(body.areas)
    ? body.areas.filter((area: unknown): area is string => typeof area === "string" && area.trim().length > 0).slice(0, 10).map((area: string) => area.trim().slice(0, 60))
    : undefined
  const lat = body.lat === undefined || body.lat === null ? undefined : Number(body.lat)
  const lng = body.lng === undefined || body.lng === null ? undefined : Number(body.lng)
  if (lat !== undefined && (!Number.isFinite(lat) || Math.abs(lat) > 90)) return apiError("Invalid latitude.")
  if (lng !== undefined && (!Number.isFinite(lng) || Math.abs(lng) > 180)) return apiError("Invalid longitude.")
  const availability = await setAgentAvailability(auth.user.id, { status, areas, lat, lng }, auth.user)
  return NextResponse.json({ availability })
}
