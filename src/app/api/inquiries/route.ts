import { NextResponse } from "next/server"
import { inquiries, Inquiry, properties, userFromRequest, createAudit } from "@/lib/data-store"
import { listings } from "@/lib/ee-data"

const MIN_MESSAGE_LENGTH = 5
const MAX_MESSAGE_LENGTH = 2000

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

  let result = [...inquiries]

  if (user.role === "buyer") {
    result = result.filter((i) => i.userId === user.id)
  } else if (user.role === "owner" || user.role === "agent") {
    const myPropertyIds = properties.filter((p) => p.ownerId === user.id).map((p) => p.id)
    result = result.filter((i) => myPropertyIds.includes(i.propertyId))
  }
  // admin sees all

  return NextResponse.json({ inquiries: result })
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

  const message = typeof body.message === "string" ? body.message.trim() : ""
  if (message.length < MIN_MESSAGE_LENGTH) {
    return NextResponse.json({ error: "Please write a short message for the agent." }, { status: 400 })
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    return NextResponse.json({ error: "Messages are limited to 2,000 characters." }, { status: 400 })
  }

  const newInquiry: Inquiry = {
    id: `i-${Date.now()}`,
    propertyId: target.propertyId,
    propertyTitle: target.propertyTitle,
    userId: user.id,
    userName: user.name,
    userEmail: user.email,
    userPhone: user.phone ?? "—",
    message,
    status: "new",
    createdAt: new Date().toISOString(),
  }

  inquiries.push(newInquiry)
  createAudit(user, "inquiry.created", `New inquiry for ${target.propertyTitle}`)

  return NextResponse.json({ inquiry: newInquiry }, { status: 201 })
}
