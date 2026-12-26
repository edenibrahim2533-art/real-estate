import { NextResponse } from "next/server"
import { createAudit, getInquiry, getPropertyByKey, updateInquiryStatus, userFromRequest } from "@/lib/data-store"
import { manageablePropertyKeys } from "@/lib/catalogue"

const INQUIRY_STATUSES = ["new", "contacted", "appointment_scheduled", "closed"] as const

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const user = await userFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const target = await getInquiry(id)
  if (!target) {
    return NextResponse.json({ error: "Inquiry not found" }, { status: 404 })
  }

  const property = await getPropertyByKey(target.propertyId)
  let managesProperty = false
  if (user.role !== "admin") {
    const keys = await manageablePropertyKeys(user)
    managesProperty = keys.includes(target.propertyId) || (property ? property.ownerId === user.id : false)
  }
  if (user.role !== "admin" && !managesProperty) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const body = await request.json().catch(() => null)
  const status = INQUIRY_STATUSES.includes(body?.status)
    ? (body.status as (typeof INQUIRY_STATUSES)[number])
    : null
  if (!status) {
    return NextResponse.json({ error: "Choose a valid inquiry status." }, { status: 400 })
  }

  const updated = await updateInquiryStatus(id, status)
  await createAudit(user, "inquiry.status_updated", `Status updated to ${status} for ${target.propertyTitle}`)

  return NextResponse.json({ inquiry: updated ?? target })
}
