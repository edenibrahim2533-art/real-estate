import { NextResponse } from "next/server"
import { createUser, createSession, publicUser, findUserByEmail } from "@/lib/data-store"
import { setSessionCookie } from "@/lib/session-cookie"
import { clientKey, rateLimit } from "@/lib/rate-limit"
import { recordReferralEvent } from "@/lib/agent-ops-store"

const SELF_SERVE_ROLES = ["buyer", "owner", "agent", "developer"] as const
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }

  const limit = rateLimit(`register:${clientKey(request)}`, 20, 15 * 60 * 1000)
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many sign-up attempts. Try again later." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
    )
  }

  const firstName = typeof body.firstName === "string" ? body.firstName.trim() : ""
  const lastName = typeof body.lastName === "string" ? body.lastName.trim() : ""
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : ""
  const phone = typeof body.phone === "string" && body.phone.trim() ? body.phone.trim() : undefined
  const password = typeof body.password === "string" ? body.password : ""
  const referralCode = typeof body.referralCode === "string" ? body.referralCode.trim().toUpperCase().slice(0, 24) : ""
  const role = SELF_SERVE_ROLES.includes(body.role)
    ? (body.role as (typeof SELF_SERVE_ROLES)[number])
    : null
  const wantsCompany = body.accountType === "company"
  const companyName = typeof body.companyName === "string" ? body.companyName.trim().replace(/\s+/g, " ") : ""
  const accountType: "individual" | "company" = wantsCompany ? "company" : "individual"

  if (!firstName || !lastName || !email || !password) {
    return NextResponse.json(
      { error: "Missing required fields" },
      { status: 400 }
    )
  }

  if (!role) {
    return NextResponse.json(
      { error: "Choose a valid account type." },
      { status: 400 }
    )
  }

  if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 })
  }

  if (firstName.length > 80 || lastName.length > 80 || (phone && phone.length > 40)) {
    return NextResponse.json({ error: "One of the details you entered is too long." }, { status: 400 })
  }

  if (wantsCompany) {
    if (role !== "owner" && role !== "developer") {
      return NextResponse.json({ error: "Company accounts are for property owners and developers." }, { status: 400 })
    }
    if (companyName.length < 2 || companyName.length > 120) {
      return NextResponse.json({ error: "Enter your company name (2–120 characters)." }, { status: 400 })
    }
  }

  if (password.length < 6 || password.length > 200) {
    return NextResponse.json(
      { error: "Password must be at least 6 characters" },
      { status: 400 }
    )
  }

  const existing = await findUserByEmail(email)
  if (existing) {
    return NextResponse.json(
      { error: "Email already registered" },
      { status: 409 }
    )
  }

  const record = await createUser({
    name: `${firstName} ${lastName}`,
    email,
    phone,
    password,
    role,
    accountType,
    companyName: wantsCompany ? companyName : null,
    referredByCode: referralCode || null,
  })

  if (referralCode) {
    await recordReferralEvent(referralCode, "signup", { actorUserId: record.id }).catch(() => false)
  }

  const token = await createSession(record.id)
  const response = NextResponse.json(
    {
      success: true,
      token,
      user: publicUser(record),
    },
    { status: 201 }
  )
  setSessionCookie(response, token, request)
  return response
}
