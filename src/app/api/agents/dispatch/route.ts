import { NextResponse } from "next/server"
import { apiError, requireApiUser } from "@/lib/api-helpers"
import { planDispatch } from "@/lib/agent-ops-store"

export async function GET(request: Request) {
  const auth = await requireApiUser(request, ["agent", "owner", "admin"])
  if (auth.response) return auth.response
  const url = new URL(request.url)
  const propertyId = url.searchParams.get("propertyId") ?? ""
  const fallbackMinutes = Number(url.searchParams.get("fallbackMinutes") ?? 10)
  if (!propertyId) return apiError("Choose a property to dispatch.")
  const plan = await planDispatch(propertyId, Number.isFinite(fallbackMinutes) ? fallbackMinutes : 10)
  if (!plan) return apiError("Property not found.", 404)
  return NextResponse.json({ plan })
}
