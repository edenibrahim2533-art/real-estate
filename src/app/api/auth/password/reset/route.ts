import { NextResponse } from "next/server"
import { consumePasswordResetToken, verifyPasswordResetToken } from "@/lib/security-store"
import { clientKey, rateLimit } from "@/lib/rate-limit"
import { findUserById, createAudit } from "@/lib/data-store"

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token") ?? ""
  const userId = await verifyPasswordResetToken(token)
  return NextResponse.json({ valid: Boolean(userId) }, { status: userId ? 200 : 400 })
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const token = typeof body?.token === "string" ? body.token.trim() : ""
  const password = typeof body?.password === "string" ? body.password : ""
  const limit = rateLimit(`reset:${clientKey(request)}`, 10, 15 * 60 * 1000)
  if (!limit.ok) return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 })
  if (!/^[a-f0-9]{64}$/.test(token)) {
    return NextResponse.json({ error: "This reset link is invalid or has expired." }, { status: 400 })
  }
  if (password.length < 8 || password.length > 200) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 })
  }
  const userId = await verifyPasswordResetToken(token)
  if (!userId) {
    return NextResponse.json({ error: "This reset link is invalid or has expired." }, { status: 400 })
  }
  const ok = await consumePasswordResetToken(token, password)
  if (!ok) {
    return NextResponse.json({ error: "This reset link is invalid or has expired." }, { status: 400 })
  }
  const user = await findUserById(userId)
  if (user) await createAudit(user, "auth.password_reset_completed", user.email)
  return NextResponse.json({ success: true, message: "Your password has been updated. You can sign in now." })
}
