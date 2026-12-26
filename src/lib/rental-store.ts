import { and, asc, desc, eq, lte, ne, sql } from "drizzle-orm"
import { db } from "@/lib/db"
import * as tables from "@/lib/db/schema"
import { createAudit, nextId, notify, nowIso, type UserRecord } from "@/lib/data-store"
import { buildRentSchedule } from "@/lib/rental-schedule"

export { buildRentSchedule } from "@/lib/rental-schedule"

export type LeaseStatus = "active" | "expiring" | "renewed" | "ended"
export type LeasePaymentStatus = "due" | "paid" | "overdue"

export interface Lease {
  id: string
  propertyId: string
  propertyTitle: string
  unitLabel: string
  tenantId: string
  tenantName: string
  ownerId: string
  ownerName: string
  agentUserId?: string | null
  agentName?: string | null
  rentEtb: number
  depositEtb: number
  startDate: string
  endDate: string
  noticeDays: number
  renewalOption: string
  status: LeaseStatus
  createdAt: string
  updatedAt: string
}

export interface LeasePayment {
  id: string
  leaseId: string
  period: string
  dueDate: string
  amountEtb: number
  kind: "rent" | "deposit"
  status: LeasePaymentStatus
  paidAt?: string | null
  method?: string | null
  receipt?: string | null
  reminderSentAt?: string | null
  createdAt: string
}

function toLease(row: typeof tables.leases.$inferSelect): Lease {
  return {
    id: row.id,
    propertyId: row.propertyId,
    propertyTitle: row.propertyTitle,
    unitLabel: row.unitLabel,
    tenantId: row.tenantId,
    tenantName: row.tenantName,
    ownerId: row.ownerId,
    ownerName: row.ownerName ?? "",
    agentUserId: row.agentUserId,
    agentName: row.agentName,
    rentEtb: Number(row.rentEtb),
    depositEtb: Number(row.depositEtb),
    startDate: row.startDate,
    endDate: row.endDate,
    noticeDays: row.noticeDays,
    renewalOption: row.renewalOption,
    status: row.status as LeaseStatus,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt || row.createdAt,
  }
}

function toPayment(row: typeof tables.leasePayments.$inferSelect): LeasePayment {
  return {
    id: row.id,
    leaseId: row.leaseId,
    period: row.period,
    dueDate: row.dueDate,
    amountEtb: Number(row.amountEtb),
    kind: row.kind as LeasePayment["kind"],
    status: row.status as LeasePaymentStatus,
    paidAt: row.paidAt,
    method: row.method,
    receipt: row.receipt,
    reminderSentAt: row.reminderSentAt,
    createdAt: row.createdAt,
  }
}

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

function parseDate(value: string): Date | null {
  if (!DATE_PATTERN.test(value)) return null
  const parsed = new Date(`${value}T00:00:00Z`)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

export async function listLeases(
  filters: { tenantId?: string; ownerId?: string; agentUserId?: string; status?: LeaseStatus } = {},
): Promise<Lease[]> {
  const conditions = []
  if (filters.tenantId) conditions.push(eq(tables.leases.tenantId, filters.tenantId))
  if (filters.ownerId) conditions.push(eq(tables.leases.ownerId, filters.ownerId))
  if (filters.agentUserId) conditions.push(eq(tables.leases.agentUserId, filters.agentUserId))
  if (filters.status) conditions.push(eq(tables.leases.status, filters.status))
  const rows = await db
    .select()
    .from(tables.leases)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(tables.leases.createdAt))
    .limit(200)
  return rows.map(toLease)
}

export async function getLease(id: string): Promise<Lease | undefined> {
  const [row] = await db.select().from(tables.leases).where(eq(tables.leases.id, id)).limit(1)
  return row ? toLease(row) : undefined
}

export async function createLease(
  input: {
    propertyId: string
    propertyTitle: string
    unitLabel: string
    tenantId: string
    tenantName: string
    ownerId: string
    ownerName?: string
    agentUserId?: string | null
    agentName?: string | null
    rentEtb: number
    depositEtb: number
    startDate: string
    endDate: string
    noticeDays?: number
    renewalOption?: string
  },
  actor: UserRecord | null = null,
): Promise<Lease> {
  const schedule = buildRentSchedule(input)
  if (schedule.length === 0) throw new Error("Lease dates are invalid.")
  const timestamp = nowIso()
  const id = nextId("L")
  const [row] = await db
    .insert(tables.leases)
    .values({
      id,
      propertyId: input.propertyId,
      propertyTitle: input.propertyTitle,
      unitLabel: input.unitLabel,
      tenantId: input.tenantId,
      tenantName: input.tenantName,
      ownerId: input.ownerId,
      ownerName: input.ownerName ?? "",
      agentUserId: input.agentUserId ?? null,
      agentName: input.agentName ?? null,
      rentEtb: input.rentEtb,
      depositEtb: input.depositEtb,
      startDate: input.startDate,
      endDate: input.endDate,
      noticeDays: input.noticeDays ?? 60,
      renewalOption: input.renewalOption ?? "",
      status: "active",
      createdAt: timestamp,
      updatedAt: timestamp,
    })
    .returning()
  const rentRows = schedule
    .filter((item) => item.kind === "rent")
    .map((item) => ({
      id: nextId("lp"),
      leaseId: id,
      period: item.period,
      dueDate: item.dueDate,
      amountEtb: item.amountEtb,
      kind: item.kind,
      status: "due",
      createdAt: timestamp,
    }))
  const depositRows = schedule
    .filter((item) => item.kind === "deposit")
    .map((item) => ({
      id: nextId("lp"),
      leaseId: id,
      period: item.period,
      dueDate: item.dueDate,
      amountEtb: item.amountEtb,
      kind: item.kind,
      status: "due",
      createdAt: timestamp,
    }))
  await db.insert(tables.leasePayments).values([...depositRows, ...rentRows])
  await notify(input.tenantId, "Lease created", `${input.propertyTitle} (${input.unitLabel}) starts on ${input.startDate}.`, "lease")
  await createAudit(actor, "lease.created", `${input.propertyTitle} ${input.unitLabel}`, { leaseId: id })
  return toLease(row)
}

export async function listLeasePayments(leaseId: string): Promise<LeasePayment[]> {
  const rows = await db
    .select()
    .from(tables.leasePayments)
    .where(eq(tables.leasePayments.leaseId, leaseId))
    .orderBy(asc(tables.leasePayments.dueDate))
  return rows.map(toPayment)
}

export async function listTenantPayments(tenantId: string): Promise<Array<LeasePayment & { propertyTitle: string; unitLabel: string }>> {
  const rows = await db
    .select({ payment: tables.leasePayments, propertyTitle: tables.leases.propertyTitle, unitLabel: tables.leases.unitLabel })
    .from(tables.leasePayments)
    .innerJoin(tables.leases, eq(tables.leases.id, tables.leasePayments.leaseId))
    .where(eq(tables.leases.tenantId, tenantId))
    .orderBy(desc(tables.leasePayments.dueDate))
    .limit(100)
  return rows.map((row) => ({ ...toPayment(row.payment), propertyTitle: row.propertyTitle, unitLabel: row.unitLabel }))
}

/** Marks the next unpaid installment as paid and issues a receipt reference. */
export async function payNextInstallment(
  leaseId: string,
  method: string,
  actor: UserRecord | null = null,
): Promise<LeasePayment | undefined> {
  const lease = await getLease(leaseId)
  if (!lease) return undefined
  const [next] = await db
    .select()
    .from(tables.leasePayments)
    .where(and(eq(tables.leasePayments.leaseId, leaseId), ne(tables.leasePayments.status, "paid")))
    .orderBy(asc(tables.leasePayments.dueDate))
    .limit(1)
  if (!next) return undefined
  const paidAt = nowIso()
  const receipt = `RCPT-${paidAt.slice(2, 7).replace("-", "")}-${Math.floor(Math.random() * 9000 + 1000)}`
  const [row] = await db
    .update(tables.leasePayments)
    .set({ status: "paid", paidAt, method: method.trim().slice(0, 40), receipt })
    .where(eq(tables.leasePayments.id, next.id))
    .returning()
  await notify(lease.ownerId, "Rent payment recorded", `${lease.propertyTitle} · ${next.kind} ${next.period} paid via ${method}.`, "payment")
  await createAudit(actor, "lease.payment_recorded", lease.propertyTitle, { leaseId, paymentId: next.id, receipt })
  return toPayment(row)
}

export async function requestRenewal(leaseId: string, actor: UserRecord | null = null): Promise<Lease | undefined> {
  const lease = await getLease(leaseId)
  if (!lease) return undefined
  await notify(lease.ownerId, "Lease renewal requested", `${lease.tenantName} asked to renew ${lease.propertyTitle}.`, "lease")
  await updateLeaseStatus(leaseId, "expiring", actor)
  return getLease(leaseId)
}

export async function renewLease(leaseId: string, input: { months?: number; rentEtb?: number }, actor: UserRecord | null = null): Promise<Lease | undefined> {
  const lease = await getLease(leaseId)
  if (!lease) return undefined
  const months = Math.min(Math.max(Math.round(input.months ?? 12), 1), 60)
  const newRent = Math.round(input.rentEtb ?? Math.round(lease.rentEtb * 1.05))
  if (newRent <= 0) throw new Error("Rent must be positive.")
  const previousEnd = parseDate(lease.endDate)
  if (!previousEnd) return undefined
  const nextStart = new Date(previousEnd)
  nextStart.setUTCDate(nextStart.getUTCDate() + 1)
  const nextEnd = new Date(nextStart)
  nextEnd.setUTCMonth(nextEnd.getUTCMonth() + months)
  nextEnd.setUTCDate(nextEnd.getUTCDate() - 1)
  const schedule = buildRentSchedule({
    startDate: nextStart.toISOString().slice(0, 10),
    endDate: nextEnd.toISOString().slice(0, 10),
    rentEtb: newRent,
    depositEtb: 0,
  })
  const timestamp = nowIso()
  await db.insert(tables.leasePayments).values(
    schedule.map((item) => ({
      id: nextId("lp"),
      leaseId,
      period: item.period,
      dueDate: item.dueDate,
      amountEtb: item.amountEtb,
      kind: item.kind,
      status: "due",
      createdAt: timestamp,
    })),
  )
  await db
    .update(tables.leases)
    .set({
      endDate: nextEnd.toISOString().slice(0, 10),
      rentEtb: newRent,
      status: "renewed",
      updatedAt: timestamp,
    })
    .where(eq(tables.leases.id, leaseId))
  await notify(lease.tenantId, "Lease renewed", `${lease.propertyTitle} extended to ${nextEnd.toISOString().slice(0, 10)} at ETB ${newRent.toLocaleString()}/month.`, "lease")
  await createAudit(actor, "lease.renewed", lease.propertyTitle, { leaseId, months, rentEtb: newRent })
  return getLease(leaseId)
}

export async function updateLeaseStatus(leaseId: string, status: LeaseStatus, actor: UserRecord | null = null): Promise<Lease | undefined> {
  const [row] = await db
    .update(tables.leases)
    .set({ status, updatedAt: nowIso() })
    .where(eq(tables.leases.id, leaseId))
    .returning()
  if (!row) return undefined
  await createAudit(actor, `lease.${status}`, row.propertyTitle, { leaseId })
  return toLease(row)
}

/** Flags past-due instalments and sends one reminder per payment inside the lead window. */
export async function runLeaseReminders(leadDays = 7): Promise<{ overdue: number; reminded: number }> {
  const today = new Date().toISOString().slice(0, 10)
  const lead = new Date(Date.now() + leadDays * 86_400_000).toISOString().slice(0, 10)
  const overdueRows = await db
    .update(tables.leasePayments)
    .set({ status: "overdue" })
    .where(and(eq(tables.leasePayments.status, "due"), lte(tables.leasePayments.dueDate, today)))
    .returning({ id: tables.leasePayments.id })
  const dueSoon = await db
    .select({
      payment: tables.leasePayments,
      tenantId: tables.leases.tenantId,
      propertyTitle: tables.leases.propertyTitle,
    })
    .from(tables.leasePayments)
    .innerJoin(tables.leases, eq(tables.leases.id, tables.leasePayments.leaseId))
    .where(
      and(
        sql`${tables.leasePayments.status} in ('due','overdue')`,
        sql`${tables.leasePayments.reminderSentAt} is null`,
        lte(tables.leasePayments.dueDate, lead),
      ),
    )
    .limit(100)
  for (const item of dueSoon) {
    await notify(
      item.tenantId,
      "Rent payment reminder",
      `${item.propertyTitle}: ${item.payment.kind} for ${item.payment.period} of ETB ${Number(item.payment.amountEtb).toLocaleString()} is due ${item.payment.dueDate}.`,
      "payment",
    )
    await db
      .update(tables.leasePayments)
      .set({ reminderSentAt: nowIso() })
      .where(eq(tables.leasePayments.id, item.payment.id))
  }
  // Leases ending within 30 days move to "expiring" so owners see renewal work.
  const expiringBefore = new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10)
  await db
    .update(tables.leases)
    .set({ status: "expiring", updatedAt: nowIso() })
    .where(and(eq(tables.leases.status, "active"), lte(tables.leases.endDate, expiringBefore)))
  return { overdue: overdueRows.length, reminded: dueSoon.length }
}
