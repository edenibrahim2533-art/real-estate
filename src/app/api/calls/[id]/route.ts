import { NextResponse } from "next/server"
import { apiError, requireApiUser } from "@/lib/api-helpers"
import { getCall, updateCall } from "@/lib/call-store"
import { rateLimit } from "@/lib/rate-limit"

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiUser(request)
  if (auth.response) return auth.response
  const { id } = await params
  const call = await getCall(id, auth.user.id)
  if (!call) return apiError("Call not found.", 404)
  return NextResponse.json({ call })
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiUser(request)
  if (auth.response) return auth.response
  const { id } = await params
  const limit = rateLimit(`calls:signal:${auth.user.id}`, 600, 10 * 60 * 1000)
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many call signalling requests. Please wait a moment." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
    )
  }
  const body = await request.json().catch(() => null)
  if (!body || typeof body !== "object" || typeof body.action !== "string") return apiError("Invalid request body.")
  const result = await updateCall(id, auth.user, {
    action: body.action,
    offer: body.offer,
    answer: body.answer,
    candidate: body.candidate,
  })
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status ?? 400 })
  return NextResponse.json({ call: result.call })
}
