import { NextResponse } from "next/server"
import {
  createAudit,
  getProject,
  getUnit,
  holdUnit,
  markUnitSold,
  releaseExpiredHolds,
  reserveUnit,
  syncProjectCounts,
  updateUnit,
  userFromRequest,
  type UnitStatus,
} from "@/lib/data-store"

const HOLD_MINUTES = 30

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const user = await userFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  await releaseExpiredHolds()

  const unit = await getUnit(id)
  if (!unit) {
    return NextResponse.json({ error: "Unit not found" }, { status: 404 })
  }
  const project = await getProject(unit.projectId)
  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 })
  }
  const managesProject = user.role === "admin" || project.developerUserId === user.id

  const body = await request.json().catch(() => null)
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }

  const action = typeof body.action === "string" ? body.action : null

  if (action === "hold") {
    // Any signed-in buyer or agent can place a short, exclusive hold on a free unit.
    const held = await holdUnit(unit.id, user.id, HOLD_MINUTES)
    if (!held) {
      return NextResponse.json(
        { error: "That unit is no longer available. Refresh the inventory and try another unit." },
        { status: 409 },
      )
    }
    await syncProjectCounts(project.id)
    await createAudit(user, "unit.held", `${project.name} · ${unit.unitNumber}`, { unitId: unit.id })
    return NextResponse.json({ unit: held })
  }

  if (action === "reserve") {
    const isHolder = unit.status === "held" && unit.heldBy === user.id
    if (!managesProject && !isHolder) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }
    const reserved = await reserveUnit(unit.id, managesProject ? undefined : user.id)
    if (!reserved) {
      return NextResponse.json({ error: "That unit cannot be reserved in its current state." }, { status: 409 })
    }
    await syncProjectCounts(project.id)
    await createAudit(user, "unit.reserved", `${project.name} · ${unit.unitNumber}`, { unitId: unit.id })
    return NextResponse.json({ unit: reserved })
  }

  if (action === "release") {
    const isHolder = unit.status === "held" && unit.heldBy === user.id
    if (!managesProject && !isHolder) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }
    if (unit.status === "sold") {
      return NextResponse.json({ error: "Sold units cannot be released." }, { status: 409 })
    }
    const released = await updateUnit(unit.id, { status: "available" })
    await syncProjectCounts(project.id)
    await createAudit(user, "unit.released", `${project.name} · ${unit.unitNumber}`, { unitId: unit.id })
    return NextResponse.json({ unit: released ?? unit })
  }

  if (action === "sell") {
    if (!managesProject) {
      return NextResponse.json({ error: "Only the developer can mark a unit sold." }, { status: 403 })
    }
    const sold = await markUnitSold(unit.id)
    if (!sold) {
      return NextResponse.json({ error: "That unit cannot be marked sold in its current state." }, { status: 409 })
    }
    await syncProjectCounts(project.id)
    await createAudit(user, "unit.sold", `${project.name} · ${unit.unitNumber}`, { unitId: unit.id })
    return NextResponse.json({ unit: sold })
  }

  if (!managesProject) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const patch: Parameters<typeof updateUnit>[1] = {}
  if ("priceEtb" in body) {
    const priceEtb = Number(body.priceEtb)
    if (!Number.isFinite(priceEtb) || priceEtb <= 0) {
      return NextResponse.json({ error: "Enter a valid unit price in ETB." }, { status: 400 })
    }
    patch.priceEtb = priceEtb
  }
  if ("unitType" in body) {
    const unitType = typeof body.unitType === "string" ? body.unitType.trim().slice(0, 40) : ""
    if (!unitType) return NextResponse.json({ error: "Enter a unit type." }, { status: 400 })
    patch.unitType = unitType
  }
  if ("areaSqm" in body) {
    const areaSqm = Number(body.areaSqm)
    if (!Number.isFinite(areaSqm) || areaSqm <= 0) {
      return NextResponse.json({ error: "Enter a valid unit size." }, { status: 400 })
    }
    patch.areaSqm = areaSqm
  }
  if ("bedrooms" in body) {
    const bedrooms = Number(body.bedrooms)
    if (!Number.isInteger(bedrooms) || bedrooms < 0 || bedrooms > 20) {
      return NextResponse.json({ error: "Enter a valid bedroom count." }, { status: 400 })
    }
    patch.bedrooms = bedrooms
  }
  if ("bathrooms" in body) {
    const bathrooms = Number(body.bathrooms)
    if (!Number.isInteger(bathrooms) || bathrooms < 0 || bathrooms > 20) {
      return NextResponse.json({ error: "Enter a valid bathroom count." }, { status: 400 })
    }
    patch.bathrooms = bathrooms
  }
  if ("status" in body) {
    const next = body.status as UnitStatus
    if (!["available", "held", "reserved", "sold"].includes(next)) {
      return NextResponse.json({ error: "Choose a valid unit status." }, { status: 400 })
    }
    patch.status = next
  }

  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ error: "No valid unit changes provided." }, { status: 400 })
  }

  const updated = await updateUnit(unit.id, patch)
  await syncProjectCounts(project.id)
  await createAudit(user, "unit.updated", `${project.name} · ${unit.unitNumber}`, { unitId: unit.id })

  return NextResponse.json({ unit: updated ?? unit })
}
