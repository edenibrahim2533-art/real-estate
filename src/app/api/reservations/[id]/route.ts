import { NextResponse } from "next/server"
import { apiError, requireApiUser } from "@/lib/api-helpers"
import { createContractFromReservation } from "@/lib/contract-store"
import { expireReservations, listReservations, updateReservationStatus, type ReservationStatus } from "@/lib/finance-store"

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiUser(request)
  if (auth.response) return auth.response
  const { id } = await params
  await expireReservations()
  const reservations = await listReservations()
  const reservation = reservations.find((item) => item.id === id)
  if (!reservation) return apiError("Reservation not found.", 404)
  const isOwner = reservation.userId === auth.user.id
  if (!isOwner && auth.user.role !== "admin") return apiError("Forbidden", 403)

  const body = await request.json().catch(() => null)
  const action = typeof body?.action === "string" ? body.action : ""
  const transitions: Record<string, ReservationStatus> = {
    cancel: "cancelled",
    expire: "expired",
  }
  if (action === "convert") {
    const created = await createContractFromReservation(id, auth.user)
    if (!created.ok || !created.contract) {
      return apiError(created.error ?? "Unable to convert this reservation.", created.status ?? 400)
    }
    const updated = await updateReservationStatus(id, "converted", auth.user)
    return NextResponse.json({ reservation: updated, contract: { id: created.contract.id } })
  }
  const target = transitions[action]
  if (!target) return apiError("Unknown reservation action.")
  const updated = await updateReservationStatus(id, target, auth.user)
  return NextResponse.json({ reservation: updated })
}
