import { NextResponse } from "next/server"
import {
  findUserByEmail,
  publicUser,
  createSession,
  userFromRequest,
  updateUser,
  createAudit,
} from "@/lib/data-store"
import { verifyPassword } from "@/lib/password"
import { setSessionCookie } from "@/lib/session-cookie"
import { hashRecoveryCode, verifyTotp } from "@/lib/mfa"
import { clientKey, rateLimit } from "@/lib/rate-limit"

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : ""
  const password = typeof body?.password === "string" ? body.password : ""
  const mfaCode = typeof body?.mfaCode === "string" ? body.mfaCode.trim() : ""

  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required" }, { status: 400 })
  }

  const limit = rateLimit(`login:${clientKey(request)}:${email}`, 10, 15 * 60 * 1000)
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Try again later." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
    )
  }

  const user = await findUserByEmail(email)
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return NextResponse.json({ error: "Invalid email or password" }, { status: 401 })
  }

  if (user.mfaEnabled) {
    if (!mfaCode) {
      return NextResponse.json(
        { success: false, mfaRequired: true, error: "Enter your authentication code." },
        { status: 200 },
      )
    }
    const totpOk = /^\d{6}$/.test(mfaCode) ? verifyTotp(user.mfaSecret ?? "", mfaCode) : false
    let recoveryOk = false
    if (!totpOk && user.mfaRecoveryCodes?.length) {
      const index = user.mfaRecoveryCodes.indexOf(hashRecoveryCode(mfaCode))
      if (index >= 0) {
        recoveryOk = true
        const remaining = [...user.mfaRecoveryCodes]
        remaining.splice(index, 1)
        await updateUser(user.id, { mfaRecoveryCodes: remaining })
      }
    }
    if (!totpOk && !recoveryOk) {
      return NextResponse.json({ error: "Invalid authentication code." }, { status: 401 })
    }
  }

  const token = await createSession(user.id)
  await createAudit(user, "auth.login", user.email, { mfa: Boolean(user.mfaEnabled) })
  const response = NextResponse.json({ success: true, token, user: publicUser(user) })
  setSessionCookie(response, token, request)
  return response
}

export async function GET(request: Request) {
  const user = await userFromRequest(request)
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 })
  }
  return NextResponse.json({ user: publicUser(user) })
}
