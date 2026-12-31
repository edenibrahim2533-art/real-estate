import { and, asc, desc, eq, inArray, lte, ne, or, sql } from "drizzle-orm"
import { db } from "@/lib/db"
import * as tables from "@/lib/db/schema"
import { createAudit, nextId, notify, nowIso, type UserRecord } from "@/lib/data-store"
import { milestoneReleaseTarget, splitAmount, type CommissionParty } from "@/lib/commission-math"
import { sendUserSms } from "@/lib/sms-delivery"

export { splitAmount, type CommissionParty } from "@/lib/commission-math"

/* -------------------------------------------------------------------------- */
/*                              commission splitting                          */
/* -------------------------------------------------------------------------- */

export interface CommissionEntry {
  id: string
  splitId: string
  partyUserId?: string | null
  partyName: string
  role: string
  percent: number
  amountEtb: number
  /** Amount already credited to the party wallet. */
  paidEtb: number
  status: "pending" | "settled"
  walletTxId?: string | null
}

export interface CommissionSplit {
  id: string
  dealId: string
  propertyId?: string | null
  propertyTitle: string
  grossEtb: number
  status: "pending" | "settled"
  createdAt: string
  settledAt?: string | null
  entries: CommissionEntry[]
}

export const DEFAULT_COMMISSION_PARTIES: CommissionParty[] = [
  { role: "listing_agent", name: "Listing agent", percent: 30 },
  { role: "selling_agent", name: "Selling agent", percent: 35 },
  { role: "agency", name: "Agency", percent: 20 },
  { role: "platform", name: "EthioEstate platform", percent: 15 },
]

export async function createCommissionSplit(
  input: {
    dealId: string
    propertyId?: string | null
    propertyTitle: string
    salePriceEtb: number
    commissionPercent: number
    /** Explicit gross pool to distribute; used when the whole price is split (e.g. contract settlement). */
    grossEtb?: number
    parties?: CommissionParty[]
  },
  actor: UserRecord | null = null,
): Promise<CommissionSplit> {
  const grossEtb =
    input.grossEtb !== undefined
      ? Math.round(input.grossEtb)
      : Math.round((input.salePriceEtb * input.commissionPercent) / 100)
  if (
    !Number.isFinite(grossEtb) ||
    grossEtb <= 0 ||
    (input.grossEtb === undefined && (input.commissionPercent <= 0 || input.commissionPercent > 25))
  ) {
    throw new Error("Enter a valid sale price and commission rate (0–25%).")
  }
  const parties = (input.parties?.length ? input.parties : DEFAULT_COMMISSION_PARTIES).filter((party) => party.percent > 0)
  if (parties.length === 0) throw new Error("At least one party must receive a commission share.")
  const shares = splitAmount(grossEtb, parties)
  const timestamp = nowIso()
  const id = nextId("cs")
  const [split] = await db
    .insert(tables.commissionSplits)
    .values({
      id,
      dealId: input.dealId,
      propertyId: input.propertyId ?? null,
      propertyTitle: input.propertyTitle,
      grossEtb,
      status: "pending",
      createdAt: timestamp,
      settledAt: null,
    })
    .returning()
  const entryRows = await Promise.all(
    shares.map(async (share) => {
      const inserted = await db
        .insert(tables.commissionEntries)
        .values({
          id: nextId("ce"),
          splitId: id,
          partyUserId: share.userId ?? null,
          partyName: share.name,
          role: share.role,
          percent: share.percent,
          amountEtb: share.amountEtb,
          paidEtb: 0,
          status: "pending",
          walletTxId: null,
        })
        .returning()
      return inserted[0]
    }),
  )
  await createAudit(actor, "commission.split_created", input.propertyTitle, { splitId: id, grossEtb })
  return {
    id: split.id,
    dealId: split.dealId,
    propertyId: split.propertyId,
    propertyTitle: split.propertyTitle,
    grossEtb: Number(split.grossEtb),
    status: split.status as CommissionSplit["status"],
    createdAt: split.createdAt,
    settledAt: split.settledAt,
    entries: entryRows.map((row) => ({
      id: row.id,
      splitId: row.splitId,
      partyUserId: row.partyUserId,
      partyName: row.partyName,
      role: row.role,
      percent: row.percent,
      amountEtb: Number(row.amountEtb),
      paidEtb: Number(row.paidEtb ?? 0),
      status: row.status as CommissionEntry["status"],
      walletTxId: row.walletTxId,
    })),
  }
}

export async function listCommissionSplits(filters: { status?: string; partyUserId?: string } = {}): Promise<CommissionSplit[]> {
  let splitIds: string[] | null = null
  if (filters.partyUserId) {
    const entryRows = await db
      .select({ splitId: tables.commissionEntries.splitId })
      .from(tables.commissionEntries)
      .where(eq(tables.commissionEntries.partyUserId, filters.partyUserId))
    if (entryRows.length === 0) return []
    splitIds = [...new Set(entryRows.map((row) => row.splitId))]
  }
  const conditions = []
  if (filters.status) conditions.push(eq(tables.commissionSplits.status, filters.status))
  if (splitIds) conditions.push(inArray(tables.commissionSplits.id, splitIds))
  const splitRows = await db
    .select()
    .from(tables.commissionSplits)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(tables.commissionSplits.createdAt))
    .limit(100)
  if (splitRows.length === 0) return []
  const entryRows = await db
    .select()
    .from(tables.commissionEntries)
    .where(inArray(tables.commissionEntries.splitId, splitRows.map((row) => row.id)))
  return splitRows.map((split) => ({
    id: split.id,
    dealId: split.dealId,
    propertyId: split.propertyId,
    propertyTitle: split.propertyTitle,
    grossEtb: Number(split.grossEtb),
    status: split.status as CommissionSplit["status"],
    createdAt: split.createdAt,
    settledAt: split.settledAt,
    entries: entryRows
      .filter((entry) => entry.splitId === split.id)
      .map((entry) => ({
        id: entry.id,
        splitId: entry.splitId,
        partyUserId: entry.partyUserId,
        partyName: entry.partyName,
        role: entry.role,
        percent: entry.percent,
        amountEtb: Number(entry.amountEtb),
        paidEtb: Number(entry.paidEtb ?? 0),
        status: entry.status as CommissionEntry["status"],
        walletTxId: entry.walletTxId,
      })),
  }))
}

/**
 * Releases each party's share toward a cumulative target. Credits only the unpaid difference,
 * so a milestone release can be repeated safely and never pays twice.
 */
async function releaseSplitToTargets(input: {
  split: typeof tables.commissionSplits.$inferSelect
  entries: Array<typeof tables.commissionEntries.$inferSelect>
  targetFor: (entry: typeof tables.commissionEntries.$inferSelect) => number
  reference: string
  memo: string
  actor: UserRecord | null
  auditAction: string
  auditDetail: Record<string, unknown>
}): Promise<boolean> {
  const { split, entries, targetFor, reference, memo, actor } = input
  const timestamp = nowIso()
  let changed = false
  let allSettled = true
  for (const entry of entries) {
    const amountEtb = Number(entry.amountEtb)
    const paidEtb = Number(entry.paidEtb ?? 0)
    const target = Math.min(amountEtb, Math.max(paidEtb, targetFor(entry)))
    const delta = target - paidEtb
    let walletTxId = entry.walletTxId
    if (delta > 0 && entry.partyUserId) {
      const tx = await creditWallet(entry.partyUserId, delta, {
        reference,
        memo,
        kind: "commission",
      })
      walletTxId = tx.id
      await notify(
        entry.partyUserId,
        "Commission released",
        `ETB ${delta.toLocaleString()} was credited to your wallet for ${split.propertyTitle}.`,
        "payment",
      )
    }
    const newPaid = entry.partyUserId ? target : amountEtb
    const settled = newPaid >= amountEtb
    if (delta > 0 || settled !== (entry.status === "settled")) {
      await db
        .update(tables.commissionEntries)
        .set({ paidEtb: newPaid, status: settled ? "settled" : entry.status, walletTxId })
        .where(eq(tables.commissionEntries.id, entry.id))
      changed = true
    }
    if (!settled) allSettled = false
  }
  if (allSettled && split.status !== "settled") {
    await db
      .update(tables.commissionSplits)
      .set({ status: "settled", settledAt: timestamp })
      .where(eq(tables.commissionSplits.id, split.id))
    await createAudit(actor, "commission.split_settled", split.propertyTitle, {
      splitId: split.id,
      grossEtb: Number(split.grossEtb),
    })
    changed = true
  } else if (changed) {
    await createAudit(actor, input.auditAction, split.propertyTitle, {
      splitId: split.id,
      ...input.auditDetail,
    })
  }
  return changed
}

/** Credits every linked party wallet once and marks the split settled. */
export async function settleCommissionSplit(splitId: string, actor: UserRecord | null = null): Promise<CommissionSplit | undefined> {
  const [split] = await db.select().from(tables.commissionSplits).where(eq(tables.commissionSplits.id, splitId)).limit(1)
  if (!split || split.status === "settled") return undefined
  const entries = await db.select().from(tables.commissionEntries).where(eq(tables.commissionEntries.splitId, splitId))
  await releaseSplitToTargets({
    split,
    entries,
    targetFor: (entry) => Number(entry.amountEtb),
    reference: `split:${splitId}`,
    memo: `commission share · ${split.propertyTitle}`,
    actor,
    auditAction: "commission.split_released",
    auditDetail: { grossEtb: Number(split.grossEtb) },
  })
  const all = await listCommissionSplits()
  return all.find((item) => item.id === splitId)
}

/**
 * Releases milestone-based commission tranches for every pending split tied to a project.
 * A project contract split pays out in proportion to completed construction milestones.
 * The final completed milestone releases the remaining balance and marks the split settled.
 */
export async function releaseProjectMilestoneCommissions(
  projectId: string,
  actor: UserRecord | null = null,
): Promise<number> {
  if (!projectId) return 0
  const milestones = await db
    .select({ status: tables.projectMilestones.status })
    .from(tables.projectMilestones)
    .where(eq(tables.projectMilestones.projectId, projectId))
  const total = milestones.length
  if (total === 0) return 0
  const completed = milestones.filter((item) => item.status === "completed").length

  const reservationRows = await db
    .select({ id: tables.reservations.id })
    .from(tables.reservations)
    .where(eq(tables.reservations.projectId, projectId))
  const reservationIds = reservationRows.map((row) => row.id)

  const condition = reservationIds.length
    ? or(sql`${tables.contracts.meta}->>'projectId' = ${projectId}`, inArray(tables.contracts.reservationId, reservationIds))
    : sql`${tables.contracts.meta}->>'projectId' = ${projectId}`
  const contractRows = await db
    .select({ id: tables.contracts.id })
    .from(tables.contracts)
    .where(and(condition, eq(tables.contracts.kind, "sale")))
  const dealIds = contractRows.map((row) => row.id)
  if (dealIds.length === 0) return 0

  const splits = await db
    .select()
    .from(tables.commissionSplits)
    .where(and(inArray(tables.commissionSplits.dealId, dealIds), ne(tables.commissionSplits.status, "settled")))
  let released = 0
  for (const split of splits) {
    const entries = await db.select().from(tables.commissionEntries).where(eq(tables.commissionEntries.splitId, split.id))
    const progress = { completed, total }
    const changed = await releaseSplitToTargets({
      split,
      entries,
      targetFor: (entry) => milestoneReleaseTarget(Number(entry.amountEtb), progress.completed, progress.total),
      reference: `split:${split.id}:m${completed}-${total}`,
      memo: `${completed}/${total} project milestones · ${split.propertyTitle}`,
      actor,
      auditAction: "commission.milestone_released",
      auditDetail: { grossEtb: Number(split.grossEtb), completed, total },
    })
    if (changed) released += 1
  }
  return released
}

/* -------------------------------------------------------------------------- */
/*                                   wallets                                  */
/* -------------------------------------------------------------------------- */

export interface Wallet {
  userId: string
  balanceEtb: number
  pendingEtb: number
  updatedAt: string
}

export interface WalletTransaction {
  id: string
  userId: string
  kind: string
  amountEtb: number
  status: string
  reference?: string | null
  memo: string
  createdAt: string
}

export async function getWallet(userId: string): Promise<Wallet> {
  const [row] = await db.select().from(tables.wallets).where(eq(tables.wallets.userId, userId)).limit(1)
  if (row) {
    return { userId: row.userId, balanceEtb: Number(row.balanceEtb), pendingEtb: Number(row.pendingEtb), updatedAt: row.updatedAt }
  }
  const timestamp = nowIso()
  await db.insert(tables.wallets).values({ userId, balanceEtb: 0, pendingEtb: 0, updatedAt: timestamp }).onConflictDoNothing()
  return { userId, balanceEtb: 0, pendingEtb: 0, updatedAt: timestamp }
}

export async function listWalletTransactions(userId: string, limit = 50): Promise<WalletTransaction[]> {
  const rows = await db
    .select()
    .from(tables.walletTransactions)
    .where(eq(tables.walletTransactions.userId, userId))
    .orderBy(desc(tables.walletTransactions.createdAt))
    .limit(Math.min(Math.max(limit, 1), 200))
  return rows.map((row) => ({
    id: row.id,
    userId: row.userId,
    kind: row.kind,
    amountEtb: Number(row.amountEtb),
    status: row.status,
    reference: row.reference,
    memo: row.memo,
    createdAt: row.createdAt,
  }))
}

type DbTransaction = Parameters<Parameters<typeof db.transaction>[0]>[0]

/** Applies a wallet movement inside a caller-owned transaction; debits fail when the balance is insufficient. */
export async function applyWalletMovementInTransaction(
  tx: DbTransaction,
  userId: string,
  amountEtb: number,
  input: { kind: string; reference?: string | null; memo?: string; allowNegative?: boolean },
): Promise<WalletTransaction> {
  const amount = Math.round(amountEtb)
  if (!Number.isFinite(amount) || amount === 0) throw new Error("Enter an amount greater than zero.")
  const timestamp = nowIso()
  await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${`wallet:${userId}`}))`)
  const [wallet] = await tx.select().from(tables.wallets).where(eq(tables.wallets.userId, userId)).limit(1)
  const balance = wallet ? Number(wallet.balanceEtb) : 0
  const pending = wallet ? Number(wallet.pendingEtb) : 0
  const nextBalance = balance + amount
  if (nextBalance < 0 && !input.allowNegative) throw new Error("Insufficient wallet balance.")
  if (wallet) {
    await tx.update(tables.wallets).set({ balanceEtb: nextBalance, updatedAt: timestamp }).where(eq(tables.wallets.userId, userId))
  } else {
    await tx.insert(tables.wallets).values({ userId, balanceEtb: nextBalance, pendingEtb: pending, updatedAt: timestamp })
  }
  const [row] = await tx
    .insert(tables.walletTransactions)
    .values({
      id: nextId("wt"),
      userId,
      kind: input.kind,
      amountEtb: amount,
      status: "posted",
      reference: input.reference ?? null,
      memo: input.memo?.slice(0, 200) ?? "",
      createdAt: timestamp,
    })
    .returning()
  return {
    id: row.id,
    userId: row.userId,
    kind: row.kind,
    amountEtb: Number(row.amountEtb),
    status: row.status,
    reference: row.reference,
    memo: row.memo,
    createdAt: row.createdAt,
  }
}

/** Applies a wallet movement atomically; debits fail when the balance is insufficient. */
export async function applyWalletMovement(
  userId: string,
  amountEtb: number,
  input: { kind: string; reference?: string | null; memo?: string; allowNegative?: boolean },
): Promise<WalletTransaction> {
  return db.transaction((tx) => applyWalletMovementInTransaction(tx, userId, amountEtb, input))
}

/** Credits a wallet inside an existing transaction, e.g. when a gateway confirms a paid top-up. */
export function creditWalletInTransaction(
  tx: DbTransaction,
  userId: string,
  amountEtb: number,
  input: { reference?: string | null; memo?: string; kind?: string } = {},
): Promise<WalletTransaction> {
  return applyWalletMovementInTransaction(tx, userId, Math.abs(amountEtb), {
    kind: input.kind ?? "credit",
    reference: input.reference,
    memo: input.memo,
  })
}

export function creditWallet(
  userId: string,
  amountEtb: number,
  input: { reference?: string | null; memo?: string; kind?: string } = {},
): Promise<WalletTransaction> {
  return applyWalletMovement(userId, Math.abs(amountEtb), {
    kind: input.kind ?? "credit",
    reference: input.reference,
    memo: input.memo,
  })
}

export function withdrawFromWallet(userId: string, amountEtb: number, reference?: string): Promise<WalletTransaction> {
  return applyWalletMovement(userId, -Math.abs(amountEtb), { kind: "payout", reference, memo: "Wallet payout" })
}

/* -------------------------------------------------------------------------- */
/*                                 reservations                               */
/* -------------------------------------------------------------------------- */

export type ReservationStatus = "held" | "reserved" | "converted" | "expired" | "cancelled"

export interface Reservation {
  id: string
  unitId?: string | null
  propertyId?: string | null
  projectId?: string | null
  propertyTitle: string
  unitLabel: string
  userId: string
  userName: string
  amountEtb: number
  status: ReservationStatus
  expiresAt?: string | null
  createdAt: string
}

function toReservation(row: typeof tables.reservations.$inferSelect): Reservation {
  return {
    id: row.id,
    unitId: row.unitId,
    propertyId: row.propertyId,
    projectId: row.projectId,
    propertyTitle: row.propertyTitle,
    unitLabel: row.unitLabel,
    userId: row.userId,
    userName: row.userName,
    amountEtb: Number(row.amountEtb),
    status: row.status as ReservationStatus,
    expiresAt: row.expiresAt,
    createdAt: row.createdAt,
  }
}

export async function listReservations(filters: { userId?: string; status?: ReservationStatus } = {}): Promise<Reservation[]> {
  const conditions = []
  if (filters.userId) conditions.push(eq(tables.reservations.userId, filters.userId))
  if (filters.status) conditions.push(eq(tables.reservations.status, filters.status))
  const rows = await db
    .select()
    .from(tables.reservations)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(tables.reservations.createdAt))
    .limit(200)
  return rows.map(toReservation)
}

export async function createReservation(
  input: {
    unitId?: string
    propertyId?: string
    userId: string
    userName: string
    amountEtb?: number
    holdHours?: number
  },
  actor: UserRecord | null = null,
): Promise<Reservation> {
  const holdHours = Math.min(Math.max(input.holdHours ?? 72, 1), 168)
  const expiresAt = new Date(Date.now() + holdHours * 3_600_000).toISOString()
  let title = ""
  let unitLabel = ""
  let projectId: string | null = null
  if (input.unitId) {
    const [unit] = await db.select().from(tables.units).where(eq(tables.units.id, input.unitId)).limit(1)
    if (!unit) throw new Error("Unit not found.")
    if (unit.status !== "available") throw new Error("That unit is no longer available.")
    const [project] = await db.select().from(tables.projects).where(eq(tables.projects.id, unit.projectId)).limit(1)
    title = project?.name ?? "Off-plan unit"
    unitLabel = `${unit.block}-${unit.unitNumber} · Floor ${unit.floor}`
    projectId = unit.projectId
    await db
      .update(tables.units)
      .set({ status: "held", heldBy: input.userId, holdExpiresAt: expiresAt })
      .where(eq(tables.units.id, unit.id))
  } else if (input.propertyId) {
    const [property] = await db.select().from(tables.properties).where(eq(tables.properties.id, input.propertyId)).limit(1)
    if (!property) throw new Error("Property not found.")
    if (property.status !== "published") throw new Error("This property is not open for reservations.")
    title = property.title
    unitLabel = property.location?.neighborhood ?? ""
  } else {
    throw new Error("Choose a property or unit to reserve.")
  }
  const [row] = await db
    .insert(tables.reservations)
    .values({
      id: nextId("res"),
      unitId: input.unitId ?? null,
      propertyId: input.propertyId ?? null,
      projectId,
      propertyTitle: title,
      unitLabel,
      userId: input.userId,
      userName: input.userName,
      amountEtb: Math.max(0, Math.round(input.amountEtb ?? 0)),
      status: "held",
      expiresAt,
      createdAt: nowIso(),
    })
    .returning()
  await notify(input.userId, "Reservation held", `${title}${unitLabel ? ` (${unitLabel})` : ""} is held until ${expiresAt.slice(0, 16).replace("T", " ")} UTC.`, "reservation")
  await sendUserSms(
    input.userId,
    "reservation_held",
    { title: `${title}${unitLabel ? ` (${unitLabel})` : ""}`, until: expiresAt.slice(0, 16).replace("T", " ") },
    { dedupeKey: `reservation-held:${row.id}` },
  ).catch(() => null)
  await createAudit(actor, "reservation.created", title, { reservationId: row.id, unitId: input.unitId ?? null })
  return toReservation(row)
}

export async function updateReservationStatus(
  id: string,
  status: ReservationStatus,
  actor: UserRecord | null = null,
): Promise<Reservation | undefined> {
  const [row] = await db
    .update(tables.reservations)
    .set({ status })
    .where(eq(tables.reservations.id, id))
    .returning()
  if (!row) return undefined
  if (row.unitId && (status === "cancelled" || status === "expired")) {
    await db
      .update(tables.units)
      .set({ status: "available", heldBy: null, holdExpiresAt: null })
      .where(and(eq(tables.units.id, row.unitId), eq(tables.units.heldBy, row.userId)))
  }
  if (row.unitId && status === "converted") {
    await db.update(tables.units).set({ status: "reserved", holdExpiresAt: null }).where(eq(tables.units.id, row.unitId))
  }
  await createAudit(actor, `reservation.${status}`, row.propertyTitle, { reservationId: id })
  return toReservation(row)
}

export async function expireReservations(): Promise<number> {
  const now = nowIso()
  const stale = await db
    .select()
    .from(tables.reservations)
    .where(and(eq(tables.reservations.status, "held"), lte(tables.reservations.expiresAt, now)))
    .limit(100)
  for (const reservation of stale) {
    await updateReservationStatus(reservation.id, "expired")
  }
  return stale.length
}
