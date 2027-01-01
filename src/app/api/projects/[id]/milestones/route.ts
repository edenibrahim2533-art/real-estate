import { NextResponse } from "next/server"
import {
  createAudit,
  createProjectMilestone,
  deleteProjectMilestone,
  getProject,
  listProjectMilestones,
  userFromRequest,
  type ProjectMilestoneStatus,
} from "@/lib/data-store"
import { releaseProjectMilestoneCommissions } from "@/lib/finance-store"

const STATUSES: ProjectMilestoneStatus[] = ["planned", "in_progress", "completed"]

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await userFromRequest(request))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const { id } = await params
  const project = await getProject(id)
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 })
  return NextResponse.json({ milestones: await listProjectMilestones(project.id) })
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const user = await userFromRequest(request)
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const project = await getProject(id)
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 })
  if (user.role !== "admin" && project.developerUserId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const body = await request.json().catch(() => null)
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }

  const title = typeof body.title === "string" ? body.title.trim().slice(0, 140) : ""
  if (!title) return NextResponse.json({ error: "Enter a milestone title." }, { status: 400 })

  const description = typeof body.description === "string" ? body.description.trim().slice(0, 600) : ""
  const status = STATUSES.includes(body.status) ? (body.status as ProjectMilestoneStatus) : "planned"
  const plannedDate = typeof body.plannedDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.plannedDate) ? body.plannedDate : null
  const progressPercent = Number.isFinite(Number(body.progressPercent)) ? Number(body.progressPercent) : 0
  const sortOrder = Number.isFinite(Number(body.sortOrder)) ? Math.trunc(Number(body.sortOrder)) : 0

  const milestone = await createProjectMilestone({
    projectId: project.id,
    title,
    description,
    status,
    plannedDate,
    progressPercent,
    sortOrder,
  })
  // Adding a milestone changes the allocation denominator; re-check releases and roll back on failure.
  try {
    await releaseProjectMilestoneCommissions(project.id, user)
  } catch (error) {
    await deleteProjectMilestone(milestone.id)
    const message = error instanceof Error ? error.message : "Unable to recalculate the commission for this milestone."
    return NextResponse.json({ error: message }, { status: 409 })
  }
  await createAudit(user, "project.milestone_created", `${project.name} — ${milestone.title}`, { milestoneId: milestone.id })

  return NextResponse.json({ milestone }, { status: 201 })
}
