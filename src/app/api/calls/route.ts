import { NextResponse } from "next/server"
import { apiError, requireApiUser } from "@/lib/api-helpers"
import { listCalls, startCall } from "@/lib/call-store"
import { rateLimit } from "@/lib/rate-limit"

export async function GET(request: Request) {
  const auth = await requireApiUser(request)
  if (auth.response) return auth.response
  const activeOnly = new URL(request.url).searchParams.get("active") === "1"
  const calls = await listCalls(auth.user.id, { activeOnly })
  return NextResponse.json({ calls })
}

export async function POST(request: Request) {
  const auth = await requireApiUser(request)
  if (auth.response) return auth.response
  const limit = rateLimit(`calls:start:${auth.user.id}`, 20, 5 * 60 * 1000)
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many call attempts. Please wait a moment and try again." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
    )
  }
  const body = await request.json().catch(() => null)
  if (!body || typeof body !== "object") return apiError("Invalid request body.")
  const result = await startCall(
    typeof body.conversationId === "string" ? body.conversationId : "",
    auth.user,
    typeof body.kind === "string" ? body.kind : "",
  )
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status ?? 400 })
  return NextResponse.json({ call: result.call }, { status: 201 })
}
