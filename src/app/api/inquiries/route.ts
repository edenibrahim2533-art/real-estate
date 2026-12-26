import { NextResponse } from "next/server"
import { createAudit, createInquiry, listInquiries, notify, userFromRequest } from "@/lib/data-store"
import { manageablePropertyKeys, resolvePublicPropertyTarget } from "@/lib/catalogue"

const MIN_MESSAGE_LENGTH = 5
const MAX_MESSAGE_LENGTH = 2000

export async function GET(request: Request) {
  const user = await userFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  let result
  if (user.role === "buyer") {
    result = await listInquiries({ userId: user.id })
  } else if (user.role === "owner" || user.role === "agent") {
    const keys = await manageablePropertyKeys(user)
    result = keys.length ? await listInquiries({ propertyIds: keys }) : []
  } else {
    result = await listInquiries()
  }

  return NextResponse.json({ inquiries: result })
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

  const message = typeof body.message === "string" ? body.message.trim() : ""
  if (message.length < MIN_MESSAGE_LENGTH) {
    return NextResponse.json({ error: "Please write a short message for the agent." }, { status: 400 })
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    return NextResponse.json({ error: "Messages are limited to 2,000 characters." }, { status: 400 })
  }

  const inquiry = await createInquiry({
    propertyId: target.propertyId,
    propertyTitle: target.propertyTitle,
    user,
    message,
  })
  await createAudit(user, "inquiry.created", `New inquiry for ${target.propertyTitle}`, { inquiryId: inquiry.id })
  if (target.ownerId) {
    await notify(
      target.ownerId,
      "New inquiry",
      `${user.name} asked about ${target.propertyTitle}.`,
      "inquiry",
    )
  }

  return NextResponse.json({ inquiry }, { status: 201 })
}
