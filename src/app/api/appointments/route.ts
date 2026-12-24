import { NextResponse } from "next/server"
import { appointments, Appointment, properties, userFromRequest, createAudit } from "@/lib/data-store"
import { listings } from "@/lib/ee-data"

const MAX_ADVANCE_DAYS = 180

function resolvePropertyTitle(propertyId: unknown): { propertyId: string; propertyTitle: string } | null {
  if (typeof propertyId !== "string") return null
  const key = propertyId.trim()
  if (!key || key.length > 120) return null
  const listing = listings.find((item) => item.slug === key)
  if (listing) return { propertyId: key, propertyTitle: listing.title }
  const property = properties.find((item) => item.id === key)
  if (property) return { propertyId: key, propertyTitle: property.title }
  return null
}

export async function GET(request: Request) {
  const user = userFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  let result = [...appointments]

  if (user.role === "buyer") {
    result = result.filter((a) => a.userId === user.id)
  } else if (user.role === "owner" || user.role === "agent") {
    const myPropertyIds = properties.filter((p) => p.ownerId === user.id).map((p) => p.id)
    result = result.filter((a) => myPropertyIds.includes(a.propertyId))
  }
  // admin sees all

  return NextResponse.json({ appointments: result })
}

export async function POST(request: Request) {
  const user = userFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json().catch(() => null)
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }

  const target = resolvePropertyTitle(body.propertyId)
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

  const duplicate = appointments.find(
    (a) =>
      a.propertyId === target.propertyId &&
      a.userId === user.id &&
      a.date === date &&
      a.timeSlot === timeSlot &&
      a.status !== "cancelled"
  )
  if (duplicate) {
    return NextResponse.json(
      { error: "You already requested this viewing slot. Check My Viewings for its status.", appointment: duplicate },
      { status: 409 }
    )
  }

  const newAppointment: Appointment = {
    id: `a-${Date.now()}`,
    propertyId: target.propertyId,
    propertyTitle: target.propertyTitle,
    userId: user.id,
    userName: user.name,
    userEmail: user.email,
    userPhone: user.phone ?? "—",
    date,
    timeSlot,
    type,
    status: "pending",
    createdAt: new Date().toISOString(),
  }

  appointments.push(newAppointment)
  createAudit(user, "appointment.created", `New ${type === "virtual-tour" ? "video tour" : "viewing"} request for ${target.propertyTitle}`)

  return NextResponse.json({ appointment: newAppointment }, { status: 201 })
}
