import { NextResponse } from "next/server"
import { destroySession, tokenFromRequest } from "@/lib/data-store"
import { clearSessionCookie } from "@/lib/session-cookie"

export async function POST(request: Request) {
  await destroySession(tokenFromRequest(request))
  const response = NextResponse.json({ success: true })
  clearSessionCookie(response, request)
  return response
}
