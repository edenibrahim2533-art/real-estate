import { NextResponse } from "next/server"
import {
  decideAgentApplication,
  getProject,
  getPropertyByKey,
  listAgentApplications,
  userFromRequest,
} from "@/lib/data-store"

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const user = await userFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json().catch(() => null)
  const decision = body?.decision === "approved" || body?.decision === "rejected" ? body.decision : null
  if (!decision) {
    return NextResponse.json({ error: "Choose approve or decline." }, { status: 400 })
  }

  const pending = await listAgentApplications({ status: "pending" })
  const application = pending.find((item) => item.id === id)
  if (!application) {
    const anyStatus = (await listAgentApplications()).find((item) => item.id === id)
    if (!anyStatus) return NextResponse.json({ error: "Application not found" }, { status: 404 })
    return NextResponse.json({ error: "This application has already been decided." }, { status: 409 })
  }

  if (user.role !== "admin") {
    let ownerId: string | undefined
    if (application.targetType === "property") {
      ownerId = (await getPropertyByKey(application.targetId))?.ownerId
    } else {
      ownerId = (await getProject(application.targetId))?.developerUserId
    }
    if (ownerId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }
  }

  const result = await decideAgentApplication(application.id, decision, user)
  if (!result) {
    return NextResponse.json({ error: "This application has already been decided." }, { status: 409 })
  }

  return NextResponse.json({ application: result.application, assignment: result.assignment ?? null })
}
