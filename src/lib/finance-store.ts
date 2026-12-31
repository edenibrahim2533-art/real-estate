import { and, asc, desc, eq, inArray, lte, ne, or, sql } from "drizzle-orm"
import { db } from "@/lib/db"
import * as tables from "@/lib/db/schema"
import { createAudit, nextId, notify, nowIso, type UserRecord } from "@/lib/data-store"
import { milestoneReleaseTarget, receivedFundsCap, splitAmount, type CommissionParty } from "@/lib/commission-math"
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
  status: "pending" | "settled" | "reversed"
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

type SplitRow = typeof tables.commissionSplits.$inferSelect
type EntryRow = typeof tables.commissionEntries.$inferSelect

export interface SplitReleaseResult {
  changed: boolean
  settledNow: boolean
  releasedEtb: number
  reversedEtb: number
  credited: Array<{ userId: string; amountEtb: number }>
  audit: { action: string; detail: Record<string, unknown> } | null
}

type SplitTargetOptions = {
  targetFor: (entry: EntryRow, split: SplitRow) => number
  referenceFor: (entry: EntryRow, target: number) => string
  memo: string
  auditAction: string
  auditDetail: Record<string, unknown>
}

/**
 * Applies one split release inside a database transaction. A per-split advisory lock plus row
 * locks keep simultaneous milestone updates or settlements from crediting a wallet twice.
 * Credits only the unpaid difference; a lower target (milestone reversal) debits the excess.
 */
async function releaseSplitInTransaction(
  tx: DbTransaction,
  splitId: string,
  options: SplitTargetOptions,
): Promise<SplitReleaseResult> {
  const empty = { changed: false, settledNow: false, releasedEtb: 0, reversedEtb: 0, credited: [], audit: null }
  await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${`commission-split:${splitId}`}))`)
  const [split] = await tx.select().from(tables.commissionSplits).where(eq(tables.commissionSplits.id, splitId)).limit(1).for("update")
  if (!split || split.status === "reversed") return empty
  const entries = await tx
    .select()
    .from(tables.commissionEntries)
    .where(eq(tables.commissionEntries.splitId, splitId))
    .orderBy(asc(tables.commissionEntries.id))
    .for("update")

  const timestamp = nowIso()
  let changed = false
  let releasedEtb = 0
  let reversedEtb = 0
  let allSettled = entries.length > 0
  const credited: Array<{ userId: string; amountEtb: number }> = []
  const debitNotes: Array<{ userId: string; amountEtb: number }> = []

  for (const entry of entries) {
    const amountEtb = Number(entry.amountEtb)
    const paidEtb = Number(entry.paidEtb ?? 0)
    const requested = Math.round(options.targetFor(entry, split))
    const target = Math.min(amountEtb, Math.max(0, requested))
    if (target < paidEtb) {
      const excess = paidEtb - target
      if (!entry.partyUserId) throw new Error(`No wallet is linked to the ${entry.role} commission entry.`)
      await applyWalletMovementInTransaction(tx, entry.partyUserId, -excess, {
        kind: "commission_reversal",
        reference: options.referenceFor(entry, target),
        memo: `commission reversal · ${split.propertyTitle}`,
      })
      reversedEtb += excess
      debitNotes.push({ userId: entry.partyUserId, amountEtb: excess })
      await tx
        .update(tables.commissionEntries)
        .set({ paidEtb: target, status: "pending" })
        .where(eq(tables.commissionEntries.id, entry.id))
      changed = true
      allSettled = false
      continue
    }
    if (target > paidEtb) {
      if (!entry.partyUserId) {
        allSettled = false
        continue
      }
      const delta = target - paidEtb
      const walletTx = await applyWalletMovementInTransaction(tx, entry.partyUserId, delta, {
        kind: "commission",
        reference: options.referenceFor(entry, target),
        memo: options.memo,
      })
      releasedEtb += delta
      credited.push({ userId: entry.partyUserId, amountEtb: delta })
      const settled = target >= amountEtb
      await tx
        .update(tables.commissionEntries)
        .set({ paidEtb: target, status: settled ? "settled" : "pending", walletTxId: walletTx.id })
        .where(eq(tables.commissionEntries.id, entry.id))
      changed = true
      if (!settled) allSettled = false
      continue
    }
    if (entry.status === "settled" && (paidEtb < amountEtb || !entry.partyUserId)) allSettled = false
    if (!entry.partyUserId || paidEtb < amountEtb) allSettled = false
  }

  let audit: SplitReleaseResult["audit"] = null
  if (allSettled) {
    if (split.status !== "settled") {
      await tx
        .update(tables.commissionSplits)
        .set({ status: "settled", settledAt: timestamp })
        .where(eq(tables.commissionSplits.id, split.id))
      changed = true
      audit = { action: "commission.split_settled", detail: { splitId: split.id, grossEtb: Number(split.grossEtb) } }
    } else if (changed) {
      audit = { action: options.auditAction, detail: { splitId: split.id, ...options.auditDetail, releasedEtb, reversedEtb } }
    }
  } else {
    if (split.status === "settled") {
      await tx
        .update(tables.commissionSplits)
        .set({ status: "pending", settledAt: null })
        .where(eq(tables.commissionSplits.id, split.id))
      changed = true
    }
    if (changed) {
      audit = {
        action: options.auditAction,
        detail: { splitId: split.id, ...options.auditDetail, releasedEtb, reversedEtb },
      }
    }
  }
  return { changed, settledNow: allSettled, releasedEtb, reversedEtb, credited, debitNotes, audit } as SplitReleaseResult & {
    debitNotes: Array<{ userId: string; amountEtb: number }>
  }
}

async function releaseSplit(splitId: string, options: SplitTargetOptions, actor: UserRecord | null): Promise<SplitReleaseResult> {
  const result = await db.transaction((tx) => releaseSplitInTransaction(tx, splitId, options))
  const notes = (result as SplitReleaseResult & { debitNotes?: Array<{ userId: string; amountEtb: number }> }).debitNotes ?? []
  if (result.audit) await createAudit(actor, result.audit.action, `Commission split ${splitId}`, result.audit.detail)
  for (const credit of result.credited) {
    await notify(
      credit.userId,
      "Commission released",
      `ETB ${credit.amountEtb.toLocaleString("en-US")} was credited to your wallet for split ${splitId}.`,
      "payment",
    )
  }
  for (const debit of notes) {
    await notify(
      debit.userId,
      "Commission reversed",
      `ETB ${debit.amountEtb.toLocaleString("en-US")} was debited after a milestone or split reversal.`,
      "payment",
    )
  }
  return result
}

/** Credits every linked party wallet once and marks the split settled. */
export async function settleCommissionSplit(
  splitId: string,
  actor: UserRecord | null = null,
  options: { verifiedReceivedEtb?: number; totalPriceEtb?: number; reference?: string } = {},
): Promise<CommissionSplit | undefined> {
  const [split] = await db.select().from(tables.commissionSplits).where(eq(tables.commissionSplits.id, splitId)).limit(1)
  if (!split || split.status !== "pending") return undefined
  const cap = options.verifiedReceivedEtb !== undefined && options.totalPriceEtb !== undefined
  await releaseSplit(
    splitId,
    {
      targetFor: (entry) =>
        cap
          ? Math.min(Number(entry.amountEtb), receivedFundsCap(Number(entry.amountEtb), options.verifiedReceivedEtb!, options.totalPriceEtb!))
          : Number(entry.amountEtb),
      referenceFor: () => options.reference ?? `split:${splitId}`,
      memo: `commission share · ${split.propertyTitle}`,
      auditAction: "commission.split_released",
      auditDetail: { grossEtb: Number(split.grossEtb) },
    },
    actor,
  )
  const all = await listCommissionSplits()
  return all.find((item) => item.id === splitId)
}

/**
 * Releases milestone-based commission tranches for every pending split tied to a project.
 * Pay is proportional to completed milestones and capped by verified received funds.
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
    .select({
      id: tables.contracts.id,
      priceEtb: tables.contracts.priceEtb,
      reservationEtb: tables.contracts.reservationEtb,
      paymentAmountEtb: tables.contracts.paymentAmountEtb,
      status: tables.contracts.status,
    })
    .from(tables.contracts)
    .where(and(condition, eq(tables.contracts.kind, "sale")))
  const contractsById = new Map(contractRows.map((row) => [row.id, row]))
  const dealIds = contractRows.map((row) => row.id)
  if (dealIds.length === 0) return 0

  const splits = await db
    .select()
    .from(tables.commissionSplits)
    .where(inArray(tables.commissionSplits.dealId, dealIds))
  const openSplits = splits.filter((split) => split.status === "pending" || split.status === "settled")
  let released = 0
  for (const split of openSplits) {
    const contract = contractsById.get(split.dealId)
    const price = Number(contract?.priceEtb ?? split.grossEtb)
    const received =
      contract && contract.status === "completed"
        ? Number(contract.paymentAmountEtb ?? 0) + Number(contract.reservationEtb ?? 0)
        : 0
    const result = await releaseSplit(
      split.id,
      {
        targetFor: (entry) => {
          const amount = Number(entry.amountEtb)
          const milestone = milestoneReleaseTarget(amount, completed, total)
          const verified = receivedFundsCap(amount, received, price)
          return Math.min(amount, milestone, verified)
        },
        referenceFor: (entry, target) => `split:${split.id}:${entry.id}:${target}`,
        memo: `${completed}/${total} project milestones · ${split.propertyTitle}`,
        auditAction: "commission.milestone_released",
        auditDetail: { grossEtb: Number(split.grossEtb), completed, total, receivedEtb: received },
      },
      actor,
    )
    if (result.changed) released += 1
  }
  return released
}

/** Admin reversal for a cancelled or refunded deal: debits all released shares, atomically. */
export async function reverseCommissionSplit(
  splitId: string,
  actor: UserRecord | null = null,
  reason = "cancelled or refunded",
): Promise<CommissionSplit | undefined> {
  const result = await db.transaction(async (tx) => {
    await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${`commission-split:${splitId}`}))`)
    const [split] = await tx.select().from(tables.commissionSplits).where(eq(tables.commissionSplits.id, splitId)).limit(1).for("update")
    if (!split) throw new Error("Commission split not found.")
    if (split.status === "reversed") return { reversedEtb: 0, already: true }
    const entries = await tx
      .select()
      .from(tables.commissionEntries)
      .where(eq(tables.commissionEntries.splitId, splitId))
      .orderBy(asc(tables.commissionEntries.id))
      .for("update")
    let reversedEtb = 0
    for (const entry of entries) {
      const paidEtb = Number(entry.paidEtb ?? 0)
      if (paidEtb <= 0) continue
      if (!entry.partyUserId) throw new Error(`No wallet is linked to the ${entry.role} commission entry.`)
      await applyWalletMovementInTransaction(tx, entry.partyUserId, -paidEtb, {
        kind: "commission_reversal",
        reference: `split:${splitId}:reverse:${entry.id}`,
        memo: `commission reversal · ${split.propertyTitle}`,
      })
      reversedEtb += paidEtb
      await tx
        .update(tables.commissionEntries)
        .set({ paidEtb: 0, status: "pending", walletTxId: null })
        .where(eq(tables.commissionEntries.id, entry.id))
    }
    const timestamp = nowIso()
    await tx
      .update(tables.commissionSplits)
      .set({ status: "reversed", settledAt: timestamp })
      .where(eq(tables.commissionSplits.id, splitId))
    return { reversedEtb, already: false }
  })
  if (!result.already) {
    const [split] = await db.select().from(tables.commissionSplits).where(eq(tables.commissionSplits.id, splitId)).limit(1)
    await createAudit(actor, "commission.split_reversed", split?.propertyTitle ?? splitId, {
      splitId,
      reversedEtb: result.reversedEtb,
      reason,
    })
  }
  const all = await listCommissionSplits()
  return all.find((item) => item.id === splitId)
}

/** True when any commission from this project has already been credited to a wallet. */
export async function projectHasReleasedCommissions(projectId: string): Promise<boolean> {
  const reservationRows = await db
    .select({ id: tables.reservations.id })
    .from(tables.reservations)
    .where(eq(tables.reservations.projectId, projectId))
  const reservationIds = reservationRows.map((row) => row.id)
  const condition = reservationIds.length
    ? or(sql`${tables.contracts.meta}->>'projectId' = ${projectId}`, inArray(tables.contracts.reservationId, reservationIds))
    : sql`${tables.contracts.meta}->>'projectId' = ${projectId}`
  const contractRows = await db.select({ id: tables.contracts.id }).from(tables.contracts).where(and(condition, eq(tables.contracts.kind, "sale")))
  if (contractRows.length === 0) return false
  const splitRows = await db
    .select({ id: tables.commissionSplits.id })
    .from(tables.commissionSplits)
    .where(inArray(tables.commissionSplits.dealId, contractRows.map((row) => row.id)))
  if (splitRows.length === 0) return false
  const entries = await db
    .select({ paidEtb: tables.commissionEntries.paidEtb })
    .from(tables.commissionEntries)
    .where(inArray(tables.commissionEntries.splitId, splitRows.map((row) => row.id)))
  return entries.some((entry) => Number(entry.paidEtb ?? 0) > 0)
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

/**
 * Records a withdrawal request. Internal wallet credits stay in the ledger; no external money moves
 * here. The amount is reserved from the available balance (pendingEtb) until an admin confirms the
 * external transfer or rejects the request.
 */
export async function requestWalletPayout(userId: string, amountEtb: number, reference?: string): Promise<WalletTransaction> {
  const amount = Math.round(Math.abs(amountEtb))
  if (!Number.isFinite(amount) || amount <= 0) throw new Error("Enter a valid payout amount.")
  return db.transaction(async (tx) => {
    const timestamp = nowIso()
    await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${`wallet:${userId}`}))`)
    const [existing] = await tx.select().from(tables.wallets).where(eq(tables.wallets.userId, userId)).limit(1).for("update")
    const balance = existing ? Number(existing.balanceEtb) : 0
    const pending = existing ? Number(existing.pendingEtb) : 0
    if (amount > balance - pending) throw new Error("Insufficient available wallet balance.")
    if (existing) {
      await tx.update(tables.wallets).set({ pendingEtb: pending + amount, updatedAt: timestamp }).where(eq(tables.wallets.userId, userId))
    } else {
      await tx.insert(tables.wallets).values({ userId, balanceEtb: 0, pendingEtb: pending + amount, updatedAt: timestamp })
    }
    const [row] = await tx
      .insert(tables.walletTransactions)
      .values({
        id: nextId("wt"),
        userId,
        kind: "payout_request",
        amountEtb: -amount,
        status: "pending",
        reference: reference ?? `payout:${nextId("wr")}`,
        memo: "Payout request — external transfer not sent yet",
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
  })
}

/** Admin confirmation of an external payout transfer, or rejection that returns the reserved funds. */
export async function settleWalletPayout(
  transactionId: string,
  action: "paid" | "rejected",
  actor: UserRecord | null = null,
  externalReference?: string,
): Promise<WalletTransaction> {
  const result = await db.transaction(async (tx) => {
    const [request] = await tx
      .select()
      .from(tables.walletTransactions)
      .where(eq(tables.walletTransactions.id, transactionId))
      .limit(1)
      .for("update")
    if (!request) throw new Error("Payout request not found.")
    if (request.kind !== "payout_request") throw new Error("This transaction is not a payout request.")
    if (request.status !== "pending") throw new Error("This payout request is already completed.")
    const amount = Math.abs(Number(request.amountEtb))
    const timestamp = nowIso()
    await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${`wallet:${request.userId}`}))`)
    const [wallet] = await tx.select().from(tables.wallets).where(eq(tables.wallets.userId, request.userId)).limit(1).for("update")
    if (!wallet) throw new Error("Wallet not found.")
    const balance = Number(wallet.balanceEtb)
    const pending = Number(wallet.pendingEtb)
    if (action === "paid") {
      if (balance < amount) throw new Error("Insufficient wallet balance for this payout.")
      await tx
        .update(tables.wallets)
        .set({ balanceEtb: balance - amount, pendingEtb: Math.max(0, pending - amount), updatedAt: timestamp })
        .where(eq(tables.wallets.userId, request.userId))
    } else {
      await tx
        .update(tables.wallets)
        .set({ pendingEtb: Math.max(0, pending - amount), updatedAt: timestamp })
        .where(eq(tables.wallets.userId, request.userId))
    }
    const [updated] = await tx
      .update(tables.walletTransactions)
      .set({
        status: action === "paid" ? "paid" : "cancelled",
        memo:
          action === "paid"
            ? `External payout completed${externalReference ? ` · ${externalReference}` : ""}`
            : "Payout request rejected — funds returned",
      })
      .where(eq(tables.walletTransactions.id, transactionId))
      .returning()
    return {
      transaction: {
        id: updated.id,
        userId: updated.userId,
        kind: updated.kind,
        amountEtb: Number(updated.amountEtb),
        status: updated.status,
        reference: updated.reference,
        memo: updated.memo,
        createdAt: updated.createdAt,
      },
      amount,
    }
  })
  await createAudit(actor, action === "paid" ? "wallet.payout_paid" : "wallet.payout_rejected", transactionId, {
    userId: result.transaction.userId,
    amountEtb: result.amount,
    externalReference: externalReference ?? null,
  })
  return result.transaction
}

/** @deprecated Use requestWalletPayout so external payouts are not simulated. */
export function withdrawFromWallet(userId: string, amountEtb: number, reference?: string): Promise<WalletTransaction> {
  return requestWalletPayout(userId, amountEtb, reference)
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
