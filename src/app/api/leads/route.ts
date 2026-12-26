import { NextResponse } from "next/server"
import { LEAD_STAGES, createAudit, createLead, findUserById, listLeads, userFromRequest } from "@/lib/data-store"
import { resolvePublicPropertyTarget } from "@/lib/catalogue"

const LEAD_ROLES = ["owner", "agent", "developer", "admin"]
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function GET(request: Request) {
  const user = await userFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  if (!LEAD_ROLES.includes(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const leads = user.role === "admin" ? await listLeads() : await listLeads(user.id)
  return NextResponse.json({ leads })
}

export async function POST(request: Request) {
  const user = await userFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  if (!LEAD_ROLES.includes(user.role)) {
    return NextResponse.json({ error: "Only owners and agents can add leads." }, { status: 403 })
  }

  const body = await request.json().catch(() => null)
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }

  const name = typeof body.name === "string" ? body.name.trim() : ""
  if (!name || name.length > 120) {
    return NextResponse.json({ error: "Enter the lead's name." }, { status: 400 })
  }
  const email = typeof body.email === "string" && body.email.trim() ? body.email.trim().toLowerCase() : undefined
  if (email && (email.length > 254 || !EMAIL_PATTERN.test(email))) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 })
  }
  const phone = typeof body.phone === "string" && body.phone.trim() ? body.phone.trim().slice(0, 40) : undefined
  if (!email && !phone) {
    return NextResponse.json({ error: "Add an email or a phone number for the lead." }, { status: 400 })
  }

  const source = typeof body.source === "string" && body.source.trim() ? body.source.trim().slice(0, 40) : "manual"
  const requestedStage = typeof body.stage === "string" ? body.stage : "new"
  if (!LEAD_STAGES.includes(requestedStage as (typeof LEAD_STAGES)[number])) {
    return NextResponse.json({ error: "Choose a valid lead stage." }, { status: 400 })
  }

  let propertyId: string | undefined
  let propertyTitle: string | undefined
  if (typeof body.propertyId === "string" && body.propertyId.trim()) {
    const target = await resolvePublicPropertyTarget(body.propertyId)
    if (!target) {
      return NextResponse.json({ error: "Unknown property" }, { status: 400 })
    }
    propertyId = target.propertyId
    propertyTitle = target.propertyTitle
  }

  let valueEtb: number | undefined
  if (body.valueEtb !== undefined && body.valueEtb !== null && body.valueEtb !== "") {
    valueEtb = Number(body.valueEtb)
    if (!Number.isFinite(valueEtb) || valueEtb < 0 || valueEtb > 100_000_000_000) {
      return NextResponse.json({ error: "Enter a valid deal value in ETB." }, { status: 400 })
    }
  }
  const notes = typeof body.notes === "string" ? body.notes.trim().slice(0, 2000) : ""

  // Admins may route a lead to any owner or agent; everyone else owns their own leads.
  let ownerId = user.id
  if (user.role === "admin" && typeof body.ownerId === "string" && body.ownerId.trim()) {
    const targetOwner = await findUserById(body.ownerId.trim())
    if (!targetOwner || !["owner", "agent", "developer"].includes(targetOwner.role)) {
      return NextResponse.json({ error: "Choose a valid owner for this lead." }, { status: 400 })
    }
    ownerId = targetOwner.id
  }

  // Attribution: an agent can be credited (and given the 24h contact SLA) via an explicit id or a referral code.
  const referralCode = typeof body.referralCode === "string" && body.referralCode.trim() ? body.referralCode.trim().slice(0, 40) : null
  let agentUserId: string | null = null
  if (typeof body.agentUserId === "string" && body.agentUserId.trim()) {
    const attributed = await findUserById(body.agentUserId.trim())
    if (!attributed || attributed.role !== "agent") {
      return NextResponse.json({ error: "Choose a valid agent for attribution." }, { status: 400 })
    }
    agentUserId = attributed.id
  }

  const lead = await createLead({
    ownerId,
    name,
    email,
    phone,
    source,
    stage: requestedStage,
    propertyId,
    propertyTitle,
    agentUserId,
    referralCode,
    valueEtb,
    notes,
  })
  await createAudit(
    user,
    "lead.created",
    `${lead.name}${propertyTitle ? ` · ${propertyTitle}` : ""}${agentUserId ? " · agent attributed" : ""}`,
    { leadId: lead.id, agentUserId, referralCode },
  )

  return NextResponse.json({ lead }, { status: 201 })
}
