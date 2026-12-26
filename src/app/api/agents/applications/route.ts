import { NextResponse } from "next/server"
import {
  createAgentApplication,
  createAudit,
  getProject,
  getPropertyByKey,
  listAgentApplications,
  listProjects,
  listProperties,
  notify,
  userFromRequest,
} from "@/lib/data-store"

export async function GET(request: Request) {
  const user = await userFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  if (user.role === "admin") {
    return NextResponse.json({ applications: await listAgentApplications() })
  }
  if (user.role === "agent") {
    return NextResponse.json({ applications: await listAgentApplications({ agentUserId: user.id }) })
  }

  // Owners and developers see requests targeting their listings or projects.
  const [ownedProperties, ownedProjects] = await Promise.all([
    listProperties({ ownerId: user.id, status: "all" }),
    listProjects({ developerUserId: user.id }),
  ])
  const targetIds = [
    ...ownedProperties.flatMap((property) => (property.slug ? [property.id, property.slug] : [property.id])),
    ...ownedProjects.map((project) => project.id),
  ]
  return NextResponse.json({ applications: await listAgentApplications({ targetIds }) })
}

export async function POST(request: Request) {
  const user = await userFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  if (user.role !== "agent") {
    return NextResponse.json({ error: "Only agents can request to represent a listing." }, { status: 403 })
  }

  const body = await request.json().catch(() => null)
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }

  const targetType = body.targetType === "project" ? "project" : body.targetType === "property" ? "property" : null
  const targetKey = typeof body.targetId === "string" ? body.targetId.trim() : ""
  if (!targetType || !targetKey) {
    return NextResponse.json({ error: "Choose a listing or project to represent." }, { status: 400 })
  }

  const message = typeof body.message === "string" ? body.message.trim().slice(0, 800) : ""

  let targetName: string | undefined
  let ownerId: string | undefined
  if (targetType === "property") {
    const property = await getPropertyByKey(targetKey)
    if (!property) return NextResponse.json({ error: "Unknown listing" }, { status: 400 })
    if (property.ownerId === user.id) {
      return NextResponse.json({ error: "You already own this listing." }, { status: 409 })
    }
    targetName = property.title
    ownerId = property.ownerId
  } else {
    const project = await getProject(targetKey)
    if (!project) return NextResponse.json({ error: "Unknown project" }, { status: 400 })
    if (project.developerUserId === user.id) {
      return NextResponse.json({ error: "You already manage this project." }, { status: 409 })
    }
    targetName = project.name
    ownerId = project.developerUserId
  }

  const application = await createAgentApplication({
    agent: user,
    targetType,
    targetId: targetKey,
    targetName,
    message,
  })
  if (!application) {
    return NextResponse.json({ error: "You already have a pending request for this listing." }, { status: 409 })
  }

  await createAudit(user, "agent_application.created", `${targetName}`, { applicationId: application.id })
  if (ownerId) {
    await notify(
      ownerId,
      "Agent wants to represent your listing",
      `${user.name} asked to represent ${targetName}. Review the request in your inbox.`,
      "system",
    )
  }

  return NextResponse.json({ application }, { status: 201 })
}
