import { NextResponse } from "next/server"
import { createAudit, publicUser, updateUser, userFromRequest } from "@/lib/data-store"
import { generateRecoveryCodes, generateTotpSecret, hashRecoveryCode, otpauthUri, verifyTotp } from "@/lib/mfa"
import { clientKey, rateLimit } from "@/lib/rate-limit"

export async function GET(request: Request) {
  const user = await userFromRequest(request)
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  return NextResponse.json({
    enabled: Boolean(user.mfaEnabled),
    recoveryCodesRemaining: user.mfaRecoveryCodes?.length ?? 0,
  })
}

/** Starts enrollment: stores a pending secret and returns the otpauth URI. */
export async function POST(request: Request) {
  const user = await userFromRequest(request)
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  if (user.mfaEnabled) {
    return NextResponse.json({ error: "Two-factor authentication is already enabled." }, { status: 409 })
  }
  const limit = rateLimit(`mfa-enroll:${clientKey(request)}`, 10, 10 * 60 * 1000)
  if (!limit.ok) return NextResponse.json({ error: "Too many attempts." }, { status: 429 })

  const secret = generateTotpSecret()
  await updateUser(user.id, { mfaSecret: secret, mfaEnabled: false })
  return NextResponse.json({ secret, otpauthUrl: otpauthUri(user.email, secret) })
}

/** Confirms enrollment with the first valid code and returns one-time recovery codes. */
export async function PUT(request: Request) {
  const user = await userFromRequest(request)
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const body = await request.json().catch(() => null)
  const code = typeof body?.code === "string" ? body.code.trim() : ""
  if (!user.mfaSecret || !verifyTotp(user.mfaSecret, code)) {
    return NextResponse.json({ error: "That code is not valid. Check your authenticator and try again." }, { status: 400 })
  }
  const recoveryCodes = generateRecoveryCodes()
  const updated = await updateUser(user.id, {
    mfaEnabled: true,
    mfaRecoveryCodes: recoveryCodes.map(hashRecoveryCode),
  })
  await createAudit(user, "auth.mfa_enabled", user.email)
  return NextResponse.json({
    success: true,
    enabled: true,
    recoveryCodes,
    user: updated ? publicUser(updated) : undefined,
  })
}

/** Disables MFA after verifying a current authenticator or recovery code. */
export async function DELETE(request: Request) {
  const user = await userFromRequest(request)
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  if (!user.mfaEnabled) return NextResponse.json({ success: true, enabled: false })
  const body = await request.json().catch(() => null)
  const code = typeof body?.code === "string" ? body.code.trim() : ""
  const totpOk = verifyTotp(user.mfaSecret ?? "", code)
  const recoveryOk = (user.mfaRecoveryCodes ?? []).includes(hashRecoveryCode(code))
  if (!totpOk && !recoveryOk) {
    return NextResponse.json({ error: "Enter a valid authentication or recovery code." }, { status: 400 })
  }
  const updated = await updateUser(user.id, { mfaEnabled: false, mfaSecret: null, mfaRecoveryCodes: null })
  await createAudit(user, "auth.mfa_disabled", user.email)
  return NextResponse.json({ success: true, enabled: false, user: updated ? publicUser(updated) : undefined })
}
