import { NextResponse } from "next/server"
import {
  LEAD_STAGES,
  createAudit,
  deleteLead,
  findUserById,
  getLead,
  updateLead,
  userFromRequest,
  type Lead,
} from "@/lib/data-store"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

async function authorize(request: Request, id: string) {
  const user = await userFromRequest(request)
  if (!user) return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) }
  const lead = await getLead(id)
  if (!lead) return { error: NextResponse.json({ error: "Lead not found" }, { status: 404 }) }
  if (user.role !== "admin" && lead.ownerId !== user.id) {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) }
  }
  return { user, lead }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const context = await authorize(request, id)
  if ("error" in context) return context.error
  const { user, lead } = context

  const body = await request.json().catch(() => null)
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }

  const patch: Partial<Lead> = {}

  if ("name" in body) {
    const name = typeof body.name === "string" ? body.name.trim() : ""
    if (!name || name.length > 120) return NextResponse.json({ error: "Enter the lead's name." }, { status: 400 })
    patch.name = name
  }
  if ("email" in body) {
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : ""
    if (email && (email.length > 254 || !EMAIL_PATTERN.test(email))) {
      return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 })
    }
    patch.email = email || null
  }
  if ("phone" in body) {
    patch.phone = typeof body.phone === "string" && body.phone.trim() ? body.phone.trim().slice(0, 40) : null
  }
  if ((patch.email === null && patch.phone === null) || (patch.email === null && !patch.phone && !lead.phone)) {
    return NextResponse.json({ error: "Add an email or a phone number for the lead." }, { status: 400 })
  }
  if ("stage" in body) {
    if (!LEAD_STAGES.includes(body.stage)) {
      return NextResponse.json({ error: "Choose a valid lead stage." }, { status: 400 })
    }
    patch.stage = body.stage
  }
  if ("source" in body) {
    const source = typeof body.source === "string" ? body.source.trim().slice(0, 40) : ""
    if (!source) return NextResponse.json({ error: "Enter a lead source." }, { status: 400 })
    patch.source = source
  }
  if ("valueEtb" in body) {
    if (body.valueEtb === null || body.valueEtb === "") {
      patch.valueEtb = null
    } else {
      const valueEtb = Number(body.valueEtb)
      if (!Number.isFinite(valueEtb) || valueEtb < 0 || valueEtb > 100_000_000_000) {
        return NextResponse.json({ error: "Enter a valid deal value in ETB." }, { status: 400 })
      }
      patch.valueEtb = valueEtb
    }
  }
  if ("notes" in body) {
    patch.notes = typeof body.notes === "string" ? body.notes.trim().slice(0, 2000) : ""
  }
  if ("agentUserId" in body) {
    if (body.agentUserId === null || body.agentUserId === "") {
      patch.agentUserId = null
    } else {
      const agent = await findUserById(String(body.agentUserId).trim())
      if (!agent || agent.role !== "agent") {
        return NextResponse.json({ error: "Choose a valid agent with an agent account." }, { status: 400 })
      }
      patch.agentUserId = agent.id
    }
  }

  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ error: "No valid lead changes provided." }, { status: 400 })
  }

  const updated = await updateLead(lead.id, patch)
  if (patch.stage && patch.stage !== lead.stage) {
    await createAudit(user, "lead.stage_changed", `${lead.name}: ${lead.stage} → ${patch.stage}`, { leadId: lead.id })
  } else {
    await createAudit(user, "lead.updated", lead.name, { leadId: lead.id })
  }

  return NextResponse.json({ lead: updated ?? lead })
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const context = await authorize(request, id)
  if ("error" in context) return context.error
  const { user, lead } = context

  await deleteLead(lead.id)
  await createAudit(user, "lead.deleted", lead.name, { leadId: lead.id })

  return NextResponse.json({ success: true })
}
