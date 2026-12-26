import { NextResponse } from "next/server"
import type { UserRecord } from "@/lib/data-store"
import { apiError, requireApiUser } from "@/lib/api-helpers"
import {
  getLease,
  listLeasePayments,
  payNextInstallment,
  renewLease,
  requestRenewal,
  updateLeaseStatus,
  type Lease,
  type LeaseStatus,
} from "@/lib/rental-store"

type Authorized = { error?: NextResponse; user?: UserRecord; lease?: Lease }

async function loadAuthorized(request: Request, id: string): Promise<Authorized> {
  const auth = await requireApiUser(request)
  if (auth.response) return { error: auth.response }
  const lease = await getLease(id)
  if (!lease) return { error: apiError("Lease not found.", 404) }
  const user = auth.user
  const allowed =
    user.role === "admin" || lease.tenantId === user.id || lease.ownerId === user.id || lease.agentUserId === user.id
  if (!allowed) return { error: apiError("Forbidden", 403) }
  return { user, lease }
}

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const result = await loadAuthorized(request, id)
  if (result.error) return result.error
  const payments = await listLeasePayments(id)
  return NextResponse.json({ lease: result.lease, payments })
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const result = await loadAuthorized(request, id)
  if (result.error) return result.error
  const { user, lease } = result
  const body = await request.json().catch(() => null)
  if (!body || typeof body !== "object") return apiError("Invalid request body.")
  const action = typeof body.action === "string" ? body.action : ""

  try {
    if (action === "pay") {
      const method = typeof body.method === "string" && body.method.trim() ? body.method.trim().slice(0, 40) : "Telebirr"
      const payment = await payNextInstallment(id, method, user)
      if (!payment) return apiError("There is no outstanding payment on this lease.", 409)
      return NextResponse.json({ payment })
    }
    if (action === "request_renewal") {
      if (lease.tenantId !== user.id && user.role !== "admin") return apiError("Only the tenant can request a renewal.", 403)
      const updated = await requestRenewal(id, user)
      return NextResponse.json({ lease: updated })
    }
    if (action === "renew") {
      if (user.role !== "admin" && lease.ownerId !== user.id && lease.agentUserId !== user.id) {
        return apiError("Only the owner, assigned agent or an admin can renew a lease.", 403)
      }
      const months = body.months === undefined ? undefined : Number(body.months)
      const rentEtb = body.rentEtb === undefined ? undefined : Number(body.rentEtb)
      if (months !== undefined && (!Number.isFinite(months) || months < 1 || months > 60)) return apiError("Enter 1–60 months.")
      if (rentEtb !== undefined && (!Number.isFinite(rentEtb) || rentEtb <= 0)) return apiError("Enter a valid rent.")
      const updated = await renewLease(id, { months, rentEtb }, user)
      return NextResponse.json({ lease: updated })
    }
    if (action === "status") {
      if (user.role !== "admin" && lease.ownerId !== user.id) return apiError("Only the owner or an admin can end a lease.", 403)
      const status = body.status as LeaseStatus
      if (!["active", "expiring", "renewed", "ended"].includes(status)) return apiError("Choose a valid lease status.")
      const updated = await updateLeaseStatus(id, status, user)
      return NextResponse.json({ lease: updated })
    }
    return apiError("Unknown lease action.")
  } catch (error) {
    return apiError(error instanceof Error ? error.message : "Unable to update the lease.")
  }
}
