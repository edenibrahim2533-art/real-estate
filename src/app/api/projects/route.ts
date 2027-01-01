import { NextResponse } from "next/server"
import { createAudit, createProject, listProjects, userFromRequest } from "@/lib/data-store"
import { parseProjectInput } from "@/lib/project-input"

function slugify(value: string, suffix: string) {
  const base = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
  return `${base || "project"}-${suffix}`
}

export async function GET(request: Request) {
  if (!(await userFromRequest(request))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const projects = await listProjects()
  return NextResponse.json({ projects })
}

export async function POST(request: Request) {
  const user = await userFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  if (user.role !== "developer" && user.role !== "admin") {
    return NextResponse.json({ error: "Only developers can create projects." }, { status: 403 })
  }

  const body = await request.json().catch(() => null)
  const parsed = parseProjectInput(body)
  if (!parsed.ok || !parsed.data) {
    return NextResponse.json({ error: parsed.error ?? "Invalid project details." }, { status: 400 })
  }

  const id = `pr-${Date.now().toString(36)}`
  const project = await createProject({
    id,
    slug: slugify(parsed.data.name, id.split("-")[1] ?? "new"),
    developerUserId: user.id,
    ...parsed.data,
  })
  await createAudit(user, "project.created", `${project.name} (${project.id})`)
  return NextResponse.json({ project }, { status: 201 })
}
