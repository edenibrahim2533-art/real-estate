import { NextResponse } from "next/server"
import { createAudit, listCollaborations, updateCollaborationStatus, userFromRequest } from "@/lib/data-store"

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
  const status = body?.status === "accepted" || body?.status === "declined" ? body.status : null
  if (!status) {
    return NextResponse.json({ error: "Choose accept or decline." }, { status: 400 })
  }

  const collaboration = (await listCollaborations(user.id)).find((item) => item.id === id)
  if (!collaboration) {
    return NextResponse.json({ error: "Collaboration not found" }, { status: 404 })
  }
  if (collaboration.toAgentId !== user.id) {
    return NextResponse.json({ error: "Only the invited agent can respond." }, { status: 403 })
  }
  if (collaboration.status !== "pending") {
    return NextResponse.json({ error: "This collaboration has already been answered." }, { status: 409 })
  }

  const updated = await updateCollaborationStatus(id, status, user)
  if (!updated) {
    return NextResponse.json({ error: "This collaboration has already been answered." }, { status: 409 })
  }
  await createAudit(user, `collaboration.${status}`, collaboration.fromAgentName, { collaborationId: id })

  return NextResponse.json({ collaboration: updated })
}
