import { NextResponse } from "next/server"
import {
  createAgentAssignment,
  createAudit,
  findUserById,
  getProject,
  getPropertyByKey,
  listAgentAssignments,
  notify,
  userFromRequest,
} from "@/lib/data-store"

export async function GET(request: Request) {
  const user = await userFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  if (user.role === "admin") {
    return NextResponse.json({ assignments: await listAgentAssignments() })
  }
  if (user.role === "agent") {
    return NextResponse.json({
      assignments: await listAgentAssignments({ agentUserId: user.id, status: "active" }),
    })
  }
  return NextResponse.json({ assignments: await listAgentAssignments({ ownerId: user.id }) })
}

export async function POST(request: Request) {
  const user = await userFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  if (!["owner", "developer", "admin"].includes(user.role)) {
    return NextResponse.json({ error: "Only listing owners can assign an agent." }, { status: 403 })
  }

  const body = await request.json().catch(() => null)
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }

  const propertyKey = typeof body.propertyId === "string" ? body.propertyId.trim() : ""
  const agentId = typeof body.agentUserId === "string" ? body.agentUserId.trim() : ""
  if (!propertyKey || !agentId) {
    return NextResponse.json({ error: "Choose a listing and an agent." }, { status: 400 })
  }

  let ownerId: string
  let propertyTitle: string
  const property = await getPropertyByKey(propertyKey)
  if (property) {
    ownerId = property.ownerId
    propertyTitle = property.title
  } else {
    const project = await getProject(propertyKey)
    if (!project) return NextResponse.json({ error: "Unknown listing" }, { status: 400 })
    ownerId = project.developerUserId
    propertyTitle = project.name
  }
  if (user.role !== "admin" && ownerId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const agent = await findUserById(agentId)
  if (!agent || agent.role !== "agent") {
    return NextResponse.json({ error: "Choose a registered agent." }, { status: 400 })
  }

  let commissionPercent: number | undefined
  if (body.commissionPercent !== undefined && body.commissionPercent !== null && body.commissionPercent !== "") {
    commissionPercent = Number(body.commissionPercent)
    if (!Number.isFinite(commissionPercent) || commissionPercent < 0 || commissionPercent > 20) {
      return NextResponse.json({ error: "Commission must be between 0 and 20 percent." }, { status: 400 })
    }
  }

  const assignment = await createAgentAssignment({
    propertyId: property?.slug ?? property?.id ?? propertyKey,
    propertyTitle,
    agent: { id: agent.id, name: agent.name },
    ownerId,
    commissionPercent,
  })
  await createAudit(user, "agent_assigned", `${agent.name} → ${propertyTitle}`, { assignmentId: assignment.id })
  await notify(
    agent.id,
    "New listing assignment",
    `You now represent ${propertyTitle}. New leads for this listing will be routed to you.`,
    "system",
  )

  return NextResponse.json({ assignment }, { status: 201 })
}
