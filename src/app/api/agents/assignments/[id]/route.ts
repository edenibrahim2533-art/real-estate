import { NextResponse } from "next/server"
import { createAudit, listAgentAssignments, revokeAgentAssignment, userFromRequest } from "@/lib/data-store"

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const user = await userFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const [assignment] = (await listAgentAssignments()).filter((item) => item.id === id)
  if (!assignment) {
    return NextResponse.json({ error: "Assignment not found" }, { status: 404 })
  }
  if (user.role !== "admin" && assignment.ownerId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const revoked = await revokeAgentAssignment(id)
  if (!revoked) {
    return NextResponse.json({ error: "This assignment is no longer active." }, { status: 409 })
  }
  await createAudit(user, "agent_assignment_revoked", `${assignment.agentName} · ${assignment.propertyTitle}`)

  return NextResponse.json({ assignment: revoked })
}
