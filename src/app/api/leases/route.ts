import { NextResponse } from "next/server"
import { apiError, requireApiUser } from "@/lib/api-helpers"
import { createLease, listLeases, listLeasePayments } from "@/lib/rental-store"
import { findUserByEmail, findUserById } from "@/lib/data-store"

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

export async function GET(request: Request) {
  const auth = await requireApiUser(request)
  if (auth.response) return auth.response
  const user = auth.user
  const url = new URL(request.url)
  const status = url.searchParams.get("status") ?? undefined
  const include = url.searchParams.get("include")

  if (status && !["active", "expiring", "renewed", "ended"].includes(status)) {
    return apiError("Unknown lease status.")
  }

  let leases
  if (user.role === "admin") {
    leases = await listLeases({ status: status as never })
  } else if (user.role === "owner") {
    leases = await listLeases({ ownerId: user.id, status: status as never })
  } else if (user.role === "agent") {
    leases = await listLeases({ agentUserId: user.id, status: status as never })
  } else {
    leases = await listLeases({ tenantId: user.id, status: status as never })
  }

  if (include === "payments") {
    const withPayments = await Promise.all(leases.map(async (lease) => ({ ...lease, payments: await listLeasePayments(lease.id) })))
    return NextResponse.json({ leases: withPayments })
  }
  return NextResponse.json({ leases })
}

export async function POST(request: Request) {
  const auth = await requireApiUser(request, ["owner", "agent", "admin"])
  if (auth.response) return auth.response
  const user = auth.user
  const body = await request.json().catch(() => null)
  if (!body || typeof body !== "object") return apiError("Invalid request body.")

  const propertyTitle = typeof body.propertyTitle === "string" ? body.propertyTitle.trim().slice(0, 160) : ""
  const unitLabel = typeof body.unitLabel === "string" ? body.unitLabel.trim().slice(0, 80) : ""
  const propertyId = typeof body.propertyId === "string" ? body.propertyId.trim() : ""
  if (!propertyTitle || !unitLabel || !propertyId) return apiError("Property, unit and title are required.")

  const rentEtb = Number(body.rentEtb)
  const depositEtb = Number(body.depositEtb ?? 0)
  if (!Number.isFinite(rentEtb) || rentEtb <= 0) return apiError("Enter a valid monthly rent.")
  if (!Number.isFinite(depositEtb) || depositEtb < 0) return apiError("Enter a valid deposit amount.")

  const startDate = typeof body.startDate === "string" ? body.startDate : ""
  const endDate = typeof body.endDate === "string" ? body.endDate : ""
  if (!DATE_PATTERN.test(startDate) || !DATE_PATTERN.test(endDate)) return apiError("Enter valid start and end dates.")
  if (endDate <= startDate) return apiError("The lease must end after it starts.")

  const tenantEmail = typeof body.tenantEmail === "string" ? body.tenantEmail.trim().toLowerCase() : ""
  const tenantUserId = typeof body.tenantId === "string" ? body.tenantId.trim() : ""
  const tenant = tenantUserId ? await findUserById(tenantUserId) : tenantEmail ? await findUserByEmail(tenantEmail) : undefined
  if (!tenant) return apiError("Choose a registered tenant.", 404)
  if (tenant.role !== "buyer") return apiError("The tenant must be a registered customer account.")

  const noticeDays = body.noticeDays === undefined ? 60 : Math.round(Number(body.noticeDays))
  if (!Number.isFinite(noticeDays) || noticeDays < 0 || noticeDays > 365) return apiError("Enter a valid notice period.")

  const lease = await createLease(
    {
      propertyId,
      propertyTitle,
      unitLabel,
      tenantId: tenant.id,
      tenantName: tenant.name,
      ownerId: user.role === "owner" ? user.id : typeof body.ownerId === "string" && user.role === "admin" ? body.ownerId : user.id,
      ownerName: typeof body.ownerName === "string" ? body.ownerName.trim().slice(0, 120) : user.name,
      agentUserId: user.role === "agent" ? user.id : null,
      agentName: user.role === "agent" ? user.name : null,
      rentEtb: Math.round(rentEtb),
      depositEtb: Math.round(depositEtb),
      startDate,
      endDate,
      noticeDays,
      renewalOption: typeof body.renewalOption === "string" ? body.renewalOption.trim().slice(0, 240) : "",
    },
    user,
  )
  return NextResponse.json({ lease }, { status: 201 })
}
