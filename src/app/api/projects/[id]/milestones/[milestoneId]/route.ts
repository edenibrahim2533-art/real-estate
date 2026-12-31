import { NextResponse } from "next/server"
import {
  createAudit,
  deleteProjectMilestone,
  getProject,
  getProjectMilestone,
  updateProjectMilestone,
  userFromRequest,
  type ProjectMilestone,
  type ProjectMilestoneStatus,
} from "@/lib/data-store"
import { projectHasReleasedCommissions, releaseProjectMilestoneCommissions } from "@/lib/finance-store"

const STATUSES: ProjectMilestoneStatus[] = ["planned", "in_progress", "completed"]

async function authorize(request: Request, id: string, milestoneId: string) {
  const user = await userFromRequest(request)
  if (!user) return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) }
  const project = await getProject(id)
  if (!project) return { error: NextResponse.json({ error: "Project not found" }, { status: 404 }) }
  if (user.role !== "admin" && project.developerUserId !== user.id) {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) }
  }
  const milestone = await getProjectMilestone(milestoneId)
  if (!milestone || milestone.projectId !== project.id) {
    return { error: NextResponse.json({ error: "Milestone not found" }, { status: 404 }) }
  }
  return { user, project, milestone }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string; milestoneId: string }> },
) {
  const { id, milestoneId } = await params
  const context = await authorize(request, id, milestoneId)
  if ("error" in context) return context.error
  const { user, project, milestone } = context

  const body = await request.json().catch(() => null)
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }

  const patch: Partial<Pick<ProjectMilestone, "title" | "description" | "status" | "plannedDate" | "progressPercent" | "sortOrder">> = {}
  if ("title" in body) {
    const title = typeof body.title === "string" ? body.title.trim().slice(0, 140) : ""
    if (!title) return NextResponse.json({ error: "Enter a milestone title." }, { status: 400 })
    patch.title = title
  }
  if ("description" in body) {
    patch.description = typeof body.description === "string" ? body.description.trim().slice(0, 600) : ""
  }
  if ("status" in body) {
    if (!STATUSES.includes(body.status)) {
      return NextResponse.json({ error: "Choose planned, in progress or completed." }, { status: 400 })
    }
    patch.status = body.status as ProjectMilestoneStatus
  }
  if ("plannedDate" in body) {
    patch.plannedDate =
      typeof body.plannedDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.plannedDate) ? body.plannedDate : null
  }
  if ("progressPercent" in body) {
    const value = Number(body.progressPercent)
    if (!Number.isFinite(value) || value < 0 || value > 100) {
      return NextResponse.json({ error: "Progress must be between 0 and 100." }, { status: 400 })
    }
    patch.progressPercent = Math.round(value)
  }
  if ("sortOrder" in body) {
    const value = Number(body.sortOrder)
    if (Number.isFinite(value)) patch.sortOrder = Math.trunc(value)
  }

  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ error: "No valid milestone changes provided." }, { status: 400 })
  }

  const previous = {
    title: milestone.title,
    description: milestone.description,
    status: milestone.status,
    plannedDate: milestone.plannedDate ?? null,
    progressPercent: milestone.progressPercent,
    sortOrder: milestone.sortOrder,
  }
  const updated = await updateProjectMilestone(milestone.id, patch)

  // Release or reverse milestone commission tranches for linked sale contracts. If a reversal
  // cannot debit the already-paid wallets, the milestone change is rolled back and refused.
  try {
    await releaseProjectMilestoneCommissions(project.id, user)
  } catch (error) {
    await updateProjectMilestone(milestone.id, previous)
    const message = error instanceof Error ? error.message : "Unable to settle the commission for this milestone."
    return NextResponse.json({ error: message }, { status: 409 })
  }
  await createAudit(user, "project.milestone_updated", `${project.name} — ${milestone.title}`, { milestoneId: milestone.id })

  return NextResponse.json({ milestone: updated ?? milestone })
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string; milestoneId: string }> },
) {
  const { id, milestoneId } = await params
  const context = await authorize(request, id, milestoneId)
  if ("error" in context) return context.error
  const { user, project, milestone } = context

  if (await projectHasReleasedCommissions(project.id)) {
    return NextResponse.json(
      { error: "Commission has already been released for this project. Reverse the commission split before deleting milestones." },
      { status: 409 },
    )
  }
  await deleteProjectMilestone(milestone.id)
  await createAudit(user, "project.milestone_deleted", `${project.name} — ${milestone.title}`, { milestoneId: milestone.id })

  return NextResponse.json({ success: true })
}
