import { NextResponse } from "next/server"
import { apiError, requireApiUser } from "@/lib/api-helpers"
import { getOrCreateConversation, listConversations } from "@/lib/chat-store"

export async function GET(request: Request) {
  const auth = await requireApiUser(request)
  if (auth.response) return auth.response
  const conversations = await listConversations(auth.user.id)
  return NextResponse.json({ conversations })
}

export async function POST(request: Request) {
  const auth = await requireApiUser(request)
  if (auth.response) return auth.response
  const body = await request.json().catch(() => null)
  if (!body || typeof body !== "object") return apiError("Invalid request body.")

  let participantB = typeof body.participantId === "string" ? body.participantId.trim() : ""
  let propertyId: string | null = typeof body.propertyId === "string" && body.propertyId.trim() ? body.propertyId.trim() : null
  let propertyTitle: string | null = null

  if (propertyId) {
    const { getProperty } = await import("@/lib/data-store")
    const property = await getProperty(propertyId)
    if (!property) return apiError("Property not found.", 404)
    propertyTitle = property.title
    if (!participantB) participantB = property.ownerId
  }
  if (!participantB) return apiError("Choose who to message.")
  try {
    const conversation = await getOrCreateConversation({
      participantA: auth.user.id,
      participantB,
      propertyId,
      propertyTitle,
      subject: typeof body.subject === "string" ? body.subject : "",
      roleA: auth.user.role === "buyer" ? "Buyer" : auth.user.role === "owner" ? "Owner" : "Agent",
      roleB: "Member",
    })
    return NextResponse.json({ conversation }, { status: 201 })
  } catch (error) {
    return apiError(error instanceof Error ? error.message : "Unable to start the conversation.")
  }
}
