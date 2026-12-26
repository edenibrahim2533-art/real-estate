import { NextResponse } from "next/server"
import {
  confirmPropertyStillAvailable,
  getPropertyByKey,
  listAgentAssignments,
  userFromRequest,
} from "@/lib/data-store"

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const user = await userFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const property = await getPropertyByKey(id)
  if (!property) {
    return NextResponse.json({ error: "Property not found" }, { status: 404 })
  }

  let allowed = user.role === "admin" || property.ownerId === user.id || property.agent.id === user.id
  if (!allowed && user.role === "agent") {
    const assignments = await listAgentAssignments({ agentUserId: user.id, status: "active" })
    allowed = assignments.some(
      (assignment) => assignment.propertyId === property.id || assignment.propertyId === property.slug,
    )
  }
  if (!allowed) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  if (property.status !== "published") {
    return NextResponse.json(
      { error: "Only live listings need an availability confirmation." },
      { status: 409 },
    )
  }

  const updated = await confirmPropertyStillAvailable(property.id, user)
  return NextResponse.json({ property: updated ?? property })
}
