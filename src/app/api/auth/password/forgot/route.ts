import { NextResponse } from "next/server"
import { createAudit, findUserByEmail, notify } from "@/lib/data-store"
import { createPasswordResetToken } from "@/lib/security-store"
import { clientKey, rateLimit } from "@/lib/rate-limit"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : ""
  const limit = rateLimit(`forgot:${clientKey(request)}`, 5, 15 * 60 * 1000)
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many reset requests. Try again later." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
    )
  }
  if (!EMAIL_PATTERN.test(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 })
  }

  const generic = { success: true, message: "If that email is registered, a reset link has been sent." }
  const user = await findUserByEmail(email)
  if (!user) return NextResponse.json(generic)

  const { token, expiresAt } = await createPasswordResetToken(user.id)
  const origin = new URL(request.url).origin
  const resetUrl = `${origin}/reset-password?token=${token}`
  await notify(user.id, "Password reset requested", "A password reset link was requested for your account.", "system")
  await createAudit(user, "auth.password_reset_requested", user.email)

  // Email delivery needs a configured provider; in local/preview runs the link is returned
  // directly so the flow can be completed. Production never echoes the token.
  if (process.env.NODE_ENV !== "production") {
    return NextResponse.json({ ...generic, devResetUrl: resetUrl, expiresAt })
  }
  return NextResponse.json(generic)
}
