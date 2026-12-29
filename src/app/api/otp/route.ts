import { NextResponse } from "next/server"
import { apiError, requireApiUser } from "@/lib/api-helpers"
import { createAudit } from "@/lib/data-store"
import { createPhoneOtp, maskSmsPhone, verifyPhoneOtp } from "@/lib/sms-delivery"
import { normalizeSmsLanguage } from "@/lib/sms-templates"

/** Sends a phone verification OTP by SMS (Sent.dm). */
export async function POST(request: Request) {
  const auth = await requireApiUser(request)
  if (auth.response) return auth.response

  const body = await request.json().catch(() => null)
  const phone = body && typeof body === "object" && typeof (body as Record<string, unknown>).phone === "string"
    ? ((body as Record<string, unknown>).phone as string)
    : undefined
  const lang = normalizeSmsLanguage(body && typeof body === "object" ? (body as Record<string, unknown>).lang : undefined)

  const result = await createPhoneOtp(auth.user, phone, lang)
  if (!result.ok) {
    const status = result.error?.includes("not configured") ? 503 : 400
    return apiError(result.error ?? "Could not send the verification code.", status)
  }
  await createAudit(auth.user, "otp.sent", maskSmsPhone(result.phoneMasked), { purpose: "phone_verify" })
  return NextResponse.json({ ok: true, phoneMasked: result.phoneMasked, expiresAt: result.expiresAt, delivery: result.delivery })
}

/** Verifies the phone OTP and stores the verified number on the account. */
export async function PUT(request: Request) {
  const auth = await requireApiUser(request)
  if (auth.response) return auth.response

  const body = await request.json().catch(() => null)
  const code = body && typeof body === "object" && typeof (body as Record<string, unknown>).code === "string"
    ? ((body as Record<string, unknown>).code as string)
    : ""
  const result = await verifyPhoneOtp(auth.user.id, code)
  if (!result.ok) return apiError(result.error ?? "Verification failed.", 400)

  await createAudit(auth.user, "otp.verified", maskSmsPhone(result.phone), { purpose: "phone_verify" })
  return NextResponse.json({ ok: true, phoneMasked: maskSmsPhone(result.phone) })
}
