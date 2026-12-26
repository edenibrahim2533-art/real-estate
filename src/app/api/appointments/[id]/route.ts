import { NextResponse } from "next/server"
import {
  createAudit,
  getAppointment,
  getPropertyByKey,
  updateAppointmentStatus,
  userFromRequest,
  type Appointment,
} from "@/lib/data-store"
import { manageablePropertyKeys } from "@/lib/catalogue"

const APPOINTMENT_STATUSES: Appointment["status"][] = ["pending", "confirmed", "completed", "cancelled"]

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const user = await userFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const appointment = await getAppointment(id)
  if (!appointment) {
    return NextResponse.json({ error: "Appointment not found" }, { status: 404 })
  }

  const body = await request.json().catch(() => null)
  const status = APPOINTMENT_STATUSES.includes(body?.status)
    ? (body.status as Appointment["status"])
    : null
  if (!status) {
    return NextResponse.json({ error: "Choose a valid appointment status." }, { status: 400 })
  }

  const property = await getPropertyByKey(appointment.propertyId)
  const keys = user.role === "admin" ? [] : await manageablePropertyKeys(user)
  const managesProperty =
    keys.includes(appointment.propertyId) || (property ? property.ownerId === user.id : false)
  const isRequester = appointment.userId === user.id
  const allowed = user.role === "admin" || managesProperty || (isRequester && status === "cancelled")
  if (!allowed) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const updated = await updateAppointmentStatus(id, status)
  await createAudit(user, "appointment.status_updated", `Status updated to ${status} for ${appointment.propertyTitle}`)

  return NextResponse.json({ appointment: updated ?? appointment })
}
