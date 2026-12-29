import { NextResponse } from "next/server"
import { eq } from "drizzle-orm"
import { db } from "@/lib/db"
import * as tables from "@/lib/db/schema"
import { apiError } from "@/lib/api-helpers"
import { createAudit, publicUser, userFromRequest } from "@/lib/data-store"

const PHONE_PATTERN = /^(\+251|0)(9|7)\d{8}$/

export async function GET(request: Request) {
  const user = await userFromRequest(request)
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 })
  }
  return NextResponse.json({ user: publicUser(user) })
}

export async function PATCH(request: Request) {
  const user = await userFromRequest(request)
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await request.json().catch(() => null)
  const updates: { name?: string; phone?: string | null; companyName?: string } = {}

  if (body?.name !== undefined) {
    const name = typeof body.name === "string" ? body.name.trim().replace(/\s+/g, " ") : ""
    if (name.length < 2 || name.length > 80) return apiError("Enter your full name (2–80 characters).")
    updates.name = name
  }
  if (body?.phone !== undefined) {
    const raw = typeof body.phone === "string" ? body.phone.replace(/[\s-]/g, "") : ""
    if (raw && !PHONE_PATTERN.test(raw)) return apiError("Enter a valid Ethiopian phone number (for example 0911234567).")
    updates.phone = raw || null
  }
  if (body?.companyName !== undefined) {
    if (user.accountType !== "company") return apiError("Only company accounts have a company name.")
    const companyName = typeof body.companyName === "string" ? body.companyName.trim().replace(/\s+/g, " ") : ""
    if (companyName.length < 2 || companyName.length > 120) return apiError("Enter your company name (2–120 characters).")
    updates.companyName = companyName
  }
  if (Object.keys(updates).length === 0) return apiError("Nothing to update.")

  await db.update(tables.users).set(updates).where(eq(tables.users.id, user.id))
  await createAudit(user, "user.profile_updated", user.email)
  return NextResponse.json({ user: publicUser({ ...user, ...updates }) })
}
