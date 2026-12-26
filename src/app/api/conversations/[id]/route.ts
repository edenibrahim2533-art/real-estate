import { NextResponse } from "next/server"
import { apiError, requireApiUser } from "@/lib/api-helpers"
import { getConversation, listMessages, sendMessage } from "@/lib/chat-store"

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiUser(request)
  if (auth.response) return auth.response
  const { id } = await params
  try {
    const conversation = await getConversation(id)
    if (!conversation) return apiError("Conversation not found.", 404)
    const messages = await listMessages(id, auth.user.id)
    return NextResponse.json({ conversation, messages })
  } catch (error) {
    return apiError(error instanceof Error ? error.message : "Conversation not found.", 404)
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiUser(request)
  if (auth.response) return auth.response
  const { id } = await params
  const body = await request.json().catch(() => null)
  try {
    const message = await sendMessage(id, auth.user.id, typeof body?.body === "string" ? body.body : "", auth.user)
    return NextResponse.json({ message }, { status: 201 })
  } catch (error) {
    return apiError(error instanceof Error ? error.message : "Unable to send the message.")
  }
}
