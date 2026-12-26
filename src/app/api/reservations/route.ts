import { NextResponse } from "next/server"
import { apiError, requireApiUser } from "@/lib/api-helpers"
import { createReservation, expireReservations, listReservations } from "@/lib/finance-store"

export async function GET(request: Request) {
  const auth = await requireApiUser(request)
  if (auth.response) return auth.response
  await expireReservations()
  const status = new URL(request.url).searchParams.get("status") ?? undefined
  const reservations =
    auth.user.role === "admin" ? await listReservations({ status: status as never }) : await listReservations({ userId: auth.user.id })
  return NextResponse.json({ reservations })
}

export async function POST(request: Request) {
  const auth = await requireApiUser(request, ["buyer", "agent", "owner", "admin"])
  if (auth.response) return auth.response
  const body = await request.json().catch(() => null)
  if (!body || typeof body !== "object") return apiError("Invalid request body.")
  const unitId = typeof body.unitId === "string" && body.unitId.trim() ? body.unitId.trim() : undefined
  const propertyId = typeof body.propertyId === "string" && body.propertyId.trim() ? body.propertyId.trim() : undefined
  if (!unitId && !propertyId) return apiError("Choose a property or unit to reserve.")
  const amountEtb = body.amountEtb === undefined ? 0 : Number(body.amountEtb)
  if (!Number.isFinite(amountEtb) || amountEtb < 0) return apiError("Enter a valid reservation deposit.")
  const holdHours = body.holdHours === undefined ? 72 : Number(body.holdHours)
  if (!Number.isFinite(holdHours) || holdHours < 1 || holdHours > 168) return apiError("Holds can last between 1 and 168 hours.")
  try {
    const reservation = await createReservation(
      { unitId, propertyId, userId: auth.user.id, userName: auth.user.name, amountEtb, holdHours },
      auth.user,
    )
    return NextResponse.json({ reservation }, { status: 201 })
  } catch (error) {
    return apiError(error instanceof Error ? error.message : "Unable to create the reservation.", 409)
  }
}
