import { NextResponse } from "next/server"
import { findUserByEmail, publicUser, createSession, userFromRequest } from "@/lib/data-store"
import { verifyPassword } from "@/lib/password"
import { setSessionCookie } from "@/lib/session-cookie"

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : ""
  const password = typeof body?.password === "string" ? body.password : ""

  if (!email || !password) {
    return NextResponse.json(
      { error: "Email and password are required" },
      { status: 400 }
    )
  }

  const user = await findUserByEmail(email)
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return NextResponse.json(
      { error: "Invalid email or password" },
      { status: 401 }
    )
  }

  const token = await createSession(user.id)
  const response = NextResponse.json({
    success: true,
    token,
    user: publicUser(user),
  })
  setSessionCookie(response, token)

  return response
}

export async function GET(request: Request) {
  const user = await userFromRequest(request)
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 })
  }
  return NextResponse.json({ user: publicUser(user) })
}
