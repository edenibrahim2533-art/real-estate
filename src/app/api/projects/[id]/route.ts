import { NextResponse } from "next/server"
import { createAudit, deleteProject, getProject, updateProject, userFromRequest } from "@/lib/data-store"
import { parseProjectInput } from "@/lib/project-input"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await userFromRequest(request))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const { id } = await params
  const project = await getProject(id)
  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 })
  }
  return NextResponse.json({ project })
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const user = await userFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const project = await getProject(id)
  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 })
  }
  if (user.role !== "admin" && project.developerUserId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const body = await request.json().catch(() => null)
  const parsed = parseProjectInput(body)
  if (!parsed.ok || !parsed.data) {
    return NextResponse.json({ error: parsed.error ?? "Invalid project details." }, { status: 400 })
  }

  const updated = await updateProject(project.id, parsed.data)
  await createAudit(user, "project.updated", `${project.name} (${project.id})`)

  return NextResponse.json({ project: updated ?? project })
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const user = await userFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const project = await getProject(id)
  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 })
  }
  if (user.role !== "admin" && project.developerUserId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  await deleteProject(project.id)
  await createAudit(user, "project.deleted", `${project.name} (${project.id})`)

  return NextResponse.json({ success: true })
}
