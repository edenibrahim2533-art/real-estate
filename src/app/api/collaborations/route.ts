import { NextResponse } from "next/server"
import {
  createAudit,
  createCollaboration,
  findUserById,
  getProject,
  getPropertyByKey,
  listCollaborations,
  userFromRequest,
} from "@/lib/data-store"

export async function GET(request: Request) {
  const user = await userFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  return NextResponse.json({ collaborations: await listCollaborations(user.id) })
}

export async function POST(request: Request) {
  const user = await userFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  if (user.role !== "agent" && user.role !== "developer") {
    return NextResponse.json({ error: "Only agents can start a collaboration." }, { status: 403 })
  }

  const body = await request.json().catch(() => null)
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }

  const toAgentId = typeof body.toAgentId === "string" ? body.toAgentId.trim() : ""
  if (!toAgentId || toAgentId === user.id) {
    return NextResponse.json({ error: "Choose another agent to collaborate with." }, { status: 400 })
  }
  const partner = await findUserById(toAgentId)
  if (!partner || (partner.role !== "agent" && partner.role !== "developer")) {
    return NextResponse.json({ error: "Choose a registered agent." }, { status: 400 })
  }

  const splitPercent = Number(body.splitPercent ?? 50)
  if (!Number.isFinite(splitPercent) || splitPercent < 1 || splitPercent > 99) {
    return NextResponse.json({ error: "The commission split must be between 1 and 99 percent." }, { status: 400 })
  }
  const message = typeof body.message === "string" ? body.message.trim().slice(0, 800) : ""

  let propertyId: string | undefined
  let propertyTitle: string | undefined
  if (typeof body.propertyId === "string" && body.propertyId.trim()) {
    const property = await getPropertyByKey(body.propertyId.trim())
    if (property) {
      propertyId = property.slug ?? property.id
      propertyTitle = property.title
    } else {
      const project = await getProject(body.propertyId.trim())
      if (!project) {
        return NextResponse.json({ error: "Unknown property" }, { status: 400 })
      }
      propertyId = project.slug ?? project.id
      propertyTitle = project.name
    }
  }

  const collaboration = await createCollaboration({
    from: { id: user.id, name: user.name },
    to: { id: partner.id, name: partner.name },
    propertyId,
    propertyTitle,
    message,
    splitPercent: Math.round(splitPercent),
  })
  await createAudit(user, "collaboration.created", `${partner.name}${propertyTitle ? ` · ${propertyTitle}` : ""}`, {
    collaborationId: collaboration.id,
  })

  return NextResponse.json({ collaboration }, { status: 201 })
}
