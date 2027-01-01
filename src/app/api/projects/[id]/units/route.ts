import { NextResponse } from "next/server"
import {
  createAudit,
  createUnit,
  getProject,
  listUnits,
  syncProjectCounts,
  userFromRequest,
  type UnitStatus,
} from "@/lib/data-store"

const UNIT_STATUSES: UnitStatus[] = ["available", "held", "reserved", "sold"]

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await userFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const { id } = await params
  const project = await getProject(id)
  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 })
  }
  const status = new URL(request.url).searchParams.get("status")
  const units = await listUnits(project.id, {
    status: status && UNIT_STATUSES.includes(status as UnitStatus) ? (status as UnitStatus) : undefined,
  })
  return NextResponse.json({ units })
}

export async function POST(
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
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }

  const unitNumber = typeof body.unitNumber === "string" ? body.unitNumber.trim() : ""
  const block = typeof body.block === "string" && body.block.trim() ? body.block.trim().slice(0, 8) : "A"
  const floor = Number(body.floor ?? 1)
  const unitType = typeof body.unitType === "string" ? body.unitType.trim().slice(0, 40) : ""
  const bedrooms = Number(body.bedrooms ?? 0)
  const bathrooms = Number(body.bathrooms ?? 0)
  const areaSqm = Number(body.areaSqm)
  const priceEtb = Number(body.priceEtb)

  if (!unitNumber || unitNumber.length > 20) {
    return NextResponse.json({ error: "Enter a unit number up to 20 characters." }, { status: 400 })
  }
  if (!Number.isInteger(floor) || floor < 0 || floor > 200) {
    return NextResponse.json({ error: "Enter a valid floor." }, { status: 400 })
  }
  if (!unitType) {
    return NextResponse.json({ error: "Enter a unit type." }, { status: 400 })
  }
  if (!Number.isInteger(bedrooms) || bedrooms < 0 || bedrooms > 20) {
    return NextResponse.json({ error: "Enter a valid bedroom count." }, { status: 400 })
  }
  if (!Number.isInteger(bathrooms) || bathrooms < 0 || bathrooms > 20) {
    return NextResponse.json({ error: "Enter a valid bathroom count." }, { status: 400 })
  }
  if (!Number.isFinite(areaSqm) || areaSqm <= 0) {
    return NextResponse.json({ error: "Enter a valid unit size in square metres." }, { status: 400 })
  }
  if (!Number.isFinite(priceEtb) || priceEtb <= 0) {
    return NextResponse.json({ error: "Enter a valid unit price in ETB." }, { status: 400 })
  }

  const existing = await listUnits(project.id)
  if (existing.some((unit) => unit.block === block && unit.unitNumber === unitNumber)) {
    return NextResponse.json({ error: "That unit number already exists in this block." }, { status: 409 })
  }

  const unit = await createUnit({
    projectId: project.id,
    block,
    floor,
    unitNumber,
    unitType,
    bedrooms,
    bathrooms,
    areaSqm,
    priceEtb,
  })
  await syncProjectCounts(project.id)
  await createAudit(user, "unit.created", `${project.name} · ${block}-${unitNumber}`, { unitId: unit.id })

  return NextResponse.json({ unit }, { status: 201 })
}
