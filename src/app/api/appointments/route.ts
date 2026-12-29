import { NextResponse } from "next/server"
import { createAppointment, createAudit, listAppointments, notify, userFromRequest, type Appointment } from "@/lib/data-store"
import { manageablePropertyKeys, resolvePublicPropertyTarget } from "@/lib/catalogue"
import { sendUserSms } from "@/lib/sms-delivery"

const MAX_ADVANCE_DAYS = 180

export async function GET(request: Request) {
  const user = await userFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  let result
  if (user.role === "buyer") {
    result = await listAppointments({ userId: user.id })
  } else if (user.role === "owner" || user.role === "agent") {
    const keys = await manageablePropertyKeys(user)
    result = keys.length ? await listAppointments({ propertyIds: keys }) : []
  } else {
    result = await listAppointments()
  }

  return NextResponse.json({ appointments: result })
}

export async function POST(request: Request) {
  const user = await userFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json().catch(() => null)
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }

  const target = await resolvePublicPropertyTarget(body.propertyId)
  if (!target) return NextResponse.json({ error: "Unknown property" }, { status: 400 })

  const date = typeof body.date === "string" ? body.date.trim() : ""
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "Choose a valid date." }, { status: 400 })
  }
  const requestedDate = new Date(`${date}T00:00:00`)
  if (Number.isNaN(requestedDate.getTime())) {
    return NextResponse.json({ error: "Choose a valid date." }, { status: 400 })
  }
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const latest = new Date(today.getTime() + MAX_ADVANCE_DAYS * 86_400_000)
  if (requestedDate < today) {
    return NextResponse.json({ error: "The viewing date must be today or later." }, { status: 400 })
  }
  if (requestedDate > latest) {
    return NextResponse.json({ error: "Viewings can be requested up to 6 months ahead." }, { status: 400 })
  }

  const timeSlot = typeof body.timeSlot === "string" ? body.timeSlot.trim() : ""
  if (!timeSlot || timeSlot.length > 40) {
    return NextResponse.json({ error: "Choose a time slot." }, { status: 400 })
  }

  const type: Appointment["type"] | null =
    body.type === "virtual-tour" ? "virtual-tour" : body.type === "in-person" ? "in-person" : null
  if (!type) {
    return NextResponse.json({ error: "Choose an in-person or live video viewing." }, { status: 400 })
  }

  const mine = await listAppointments({ userId: user.id })
  const duplicate = mine.find(
    (a) =>
      a.propertyId === target.propertyId &&
      a.date === date &&
      a.timeSlot === timeSlot &&
      a.status !== "cancelled",
  )
  if (duplicate) {
    return NextResponse.json(
      { error: "You already requested this viewing slot. Check My Viewings for its status.", appointment: duplicate },
      { status: 409 },
    )
  }

  const appointment = await createAppointment({
    propertyId: target.propertyId,
    propertyTitle: target.propertyTitle,
    user,
    date,
    timeSlot,
    type,
  })
  await createAudit(
    user,
    "appointment.created",
    `New ${type === "virtual-tour" ? "video tour" : "viewing"} request for ${target.propertyTitle}`,
    { appointmentId: appointment.id },
  )
  if (target.ownerId) {
    await notify(
      target.ownerId,
      "New viewing request",
      `${user.name} requested a ${type === "virtual-tour" ? "video tour" : "viewing"} of ${target.propertyTitle} on ${date} (${timeSlot}).`,
      "appointment",
    )
    await sendUserSms(target.ownerId, "appointment_request", {
      property: target.propertyTitle,
      date,
      slot: timeSlot,
    }).catch(() => null)
  }

  return NextResponse.json({ appointment }, { status: 201 })
}
