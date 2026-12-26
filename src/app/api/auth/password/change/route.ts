import { NextResponse } from "next/server"
import { and, eq, ne } from "drizzle-orm"
import { db } from "@/lib/db"
import * as tables from "@/lib/db/schema"
import { apiError } from "@/lib/api-helpers"
import { createAudit, tokenFromRequest, userFromRequest } from "@/lib/data-store"
import { verifyPassword } from "@/lib/password"
import { setUserPassword } from "@/lib/security-store"
import { clientKey, rateLimit } from "@/lib/rate-limit"

export async function POST(request: Request) {
  const user = await userFromRequest(request)
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const limit = rateLimit(`password-change:${user.id}:${clientKey(request)}`, 5, 15 * 60 * 1000)
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many attempts. Try again later." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
    )
  }

  const body = await request.json().catch(() => null)
  const currentPassword = typeof body?.currentPassword === "string" ? body.currentPassword : ""
  const newPassword = typeof body?.newPassword === "string" ? body.newPassword : ""

  if (!verifyPassword(currentPassword, user.passwordHash)) {
    return apiError("Your current password is incorrect.", 403)
  }
  if (newPassword.length < 8 || newPassword.length > 200) {
    return apiError("New password must be at least 8 characters.")
  }
  if (newPassword === currentPassword) {
    return apiError("Choose a password you have not used before.")
  }

  await setUserPassword(user.id, newPassword)

  const token = tokenFromRequest(request)
  if (token) {
    await db
      .delete(tables.sessions)
      .where(and(eq(tables.sessions.userId, user.id), ne(tables.sessions.token, token)))
  }
  await createAudit(user, "auth.password_changed", user.email)

  return NextResponse.json({
    success: true,
    message: "Password updated. Your other devices have been signed out.",
  })
}
