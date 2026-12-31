import { createHash, randomInt } from "node:crypto"
import { and, asc, desc, eq, inArray, or, sql } from "drizzle-orm"
import { db } from "@/lib/db"
import * as tables from "@/lib/db/schema"
import { createAudit, findUserById, getOffer, getPropertyByKey, notify, nextId, nowIso, type UserRecord } from "@/lib/data-store"
import { defaultCommission, draftAmounts, maskPhone, type CommissionSplit } from "@/lib/contract-math"
import { emailConfigured, maskEmail, sendEmail, smsConfigured } from "@/lib/delivery"
import { sendTransactionalSms } from "@/lib/sms-delivery"
import { normalizeSmsLanguage, type SmsLanguage } from "@/lib/sms-templates"
import { createCommissionSplit, releaseProjectMilestoneCommissions, settleCommissionSplit } from "@/lib/finance-store"

export { commissionAmounts, maskPhone } from "@/lib/contract-math"
export type { CommissionSplit } from "@/lib/contract-math"

export const PAYMENT_METHODS = ["Telebirr", "CBE Birr", "Bank Transfer", "Card"] as const
export type PaymentMethod = (typeof PAYMENT_METHODS)[number]

export type ContractStatus = "review" | "signature" | "payment" | "completed"
export type ContractKind = "sale" | "lease" | "mandate" | "offer"

export interface ContractDocument {
  id: "sale-agreement" | "lease-agreement" | "mandate-agreement" | "offer-agreement" | "title-deed" | "terms"
  name: string
  size: string
}

export interface ContractEvent {
  id: string
  at: string
  actor: string
  label: string
}

export interface Contract {
  id: string
  kind: ContractKind
  propertyId: string | null
  propertySlug: string
  title: string
  location: string
  image: string
  beds: number
  baths: number
  areaSqm: number
  seller: string
  ownerId: string
  listingAgentId: string | null
  buyerId: string
  buyerName: string
  buyerPhone: string
  buyerEmail: string
  buyerIdType: string
  buyerIdentityVerified: boolean
  priceEtb: number
  reservationEtb: number
  amountDueEtb: number
  paymentType: string
  contractDate: string
  completionDate: string
  documents: ContractDocument[]
  commission: CommissionSplit
  meta?: Record<string, unknown>
  status: ContractStatus
  signature?: {
    method: "drawn" | "otp"
    signerName: string
    image?: string
    signedAt: string
  }
  payment?: {
    method: PaymentMethod
    amountEtb: number
    reference: string
    paidAt: string
  }
  paymentDueAt?: string
  events: ContractEvent[]
}

export type ContractView = Omit<Contract, "ownerId" | "listingAgentId">

export const PAYMENT_WINDOW_MS = 24 * 60 * 60 * 1000
const OTP_TTL_MS = 5 * 60 * 1000
const OTP_MAX_ATTEMPTS = 5
const CONTRACT_COMPLETION_DAYS = 30

const documents: ContractDocument[] = [
  { id: "sale-agreement", name: "Sale Agreement (Draft)", size: "PDF · 1.2 MB" },
  { id: "title-deed", name: "Property Title (Carta)", size: "PDF · 0.8 MB" },
  { id: "terms", name: "Terms and Conditions", size: "PDF · 0.4 MB" },
]

const KIND_PRIMARY_DOCUMENT: Record<ContractKind, ContractDocument> = {
  sale: documents[0],
  lease: { id: "lease-agreement", name: "Residential Lease Agreement (Draft)", size: "PDF · 0.9 MB" },
  mandate: { id: "mandate-agreement", name: "Agency Mandate Agreement (Draft)", size: "PDF · 0.8 MB" },
  offer: { id: "offer-agreement", name: "Property Offer Agreement (Draft)", size: "PDF · 0.7 MB" },
}

function normalizeKind(value: string | null | undefined): ContractKind {
  return value === "lease" || value === "mandate" || value === "offer" ? value : "sale"
}

function documentsFor(kind: ContractKind): ContractDocument[] {
  return [KIND_PRIMARY_DOCUMENT[kind], documents[1], documents[2]]
}

type ContractRow = typeof tables.contracts.$inferSelect
type ContractEventRow = typeof tables.contractEvents.$inferSelect

function toContract(row: ContractRow, events: ContractEventRow[]): Contract {
  const kind = normalizeKind(row.kind)
  const contract: Contract = {
    id: row.id,
    kind,
    propertyId: row.propertyId ?? null,
    propertySlug: row.propertySlug,
    title: row.title,
    location: row.location,
    image: row.image,
    beds: row.beds,
    baths: row.baths,
    areaSqm: row.areaSqm,
    seller: row.seller,
    ownerId: row.ownerId,
    listingAgentId: row.listingAgentId,
    buyerId: row.buyerId,
    buyerName: row.buyerName,
    buyerPhone: row.buyerPhone,
    buyerEmail: row.buyerEmail,
    buyerIdType: row.buyerIdType,
    buyerIdentityVerified: row.buyerIdentityVerified,
    priceEtb: Number(row.priceEtb),
    reservationEtb: Number(row.reservationEtb),
    amountDueEtb: Number(row.amountDueEtb),
    paymentType: row.paymentType,
    contractDate: row.contractDate,
    completionDate: row.completionDate,
    documents: documentsFor(kind),
    commission: row.commission,
    meta: (row.meta as Record<string, unknown> | null) ?? undefined,
    status: row.status as ContractStatus,
    paymentDueAt: row.paymentDueAt ?? undefined,
    events: events.map((event) => ({ id: event.id, at: event.at, actor: event.actor, label: event.label })),
  }
  if (row.signatureMethod && row.signedAt) {
    contract.signature = {
      method: row.signatureMethod === "otp" ? "otp" : "drawn",
      signerName: row.signerName ?? row.buyerName,
      image: row.signatureImage ?? undefined,
      signedAt: row.signedAt,
    }
  }
  if (row.paymentMethod && row.paidAt) {
    contract.payment = {
      method: row.paymentMethod as PaymentMethod,
      amountEtb: Number(row.paymentAmountEtb ?? 0),
      reference: row.paymentReference ?? "",
      paidAt: row.paidAt,
    }
  }
  return contract
}

async function eventsFor(contractIds: string[]): Promise<Map<string, ContractEventRow[]>> {
  const grouped = new Map<string, ContractEventRow[]>()
  if (contractIds.length === 0) return grouped
  const rows = await db
    .select()
    .from(tables.contractEvents)
    .where(inArray(tables.contractEvents.contractId, contractIds))
    .orderBy(asc(tables.contractEvents.at), asc(tables.contractEvents.id))
  for (const row of rows) {
    const bucket = grouped.get(row.contractId)
    if (bucket) bucket.push(row)
    else grouped.set(row.contractId, [row])
  }
  return grouped
}

async function hydrate(row: ContractRow): Promise<Contract> {
  const events = await eventsFor([row.id])
  return toContract(row, events.get(row.id) ?? [])
}

async function recordEvent(contractId: string, actor: string, label: string) {
  await db.insert(tables.contractEvents).values({
    id: nextId("cev"),
    contractId,
    at: nowIso(),
    actor,
    label,
  })
}

function hashOtp(contractId: string, userId: string, code: string) {
  return createHash("sha256").update(`${contractId}:${userId}:${code}`).digest("hex")
}

export async function getContract(id: string): Promise<Contract | undefined> {
  const [row] = await db.select().from(tables.contracts).where(eq(tables.contracts.id, id)).limit(1)
  if (!row) return undefined
  return hydrate(row)
}

export function toContractView(contract: Contract): ContractView {
  const { ownerId: _ownerId, listingAgentId: _listingAgentId, ...view } = contract
  return view
}

/** Buyers see their own contracts, listing agents and owners see theirs, admins see everything. */
export function canViewContract(user: UserRecord, contract: Contract): boolean {
  if (user.role === "admin") return true
  if (contract.buyerId === user.id) return true
  if (contract.listingAgentId && contract.listingAgentId === user.id) return true
  return contract.ownerId === user.id
}

export async function listContractsFor(user: UserRecord): Promise<Contract[]> {
  const scope =
    user.role === "admin"
      ? undefined
      : or(
          eq(tables.contracts.buyerId, user.id),
          eq(tables.contracts.ownerId, user.id),
          eq(tables.contracts.listingAgentId, user.id),
        )
  const rows = await db.select().from(tables.contracts).where(scope).orderBy(desc(tables.contracts.createdAt)).limit(200)
  const events = await eventsFor(rows.map((row) => row.id))
  return rows.map((row) => toContract(row, events.get(row.id) ?? []))
}

export interface ContractResult {
  ok: boolean
  contract?: Contract
  status?: number
  error?: string
}

export interface SignatureOtpResult {
  ok: boolean
  phoneMasked?: string
  emailMasked?: string
  expiresAt?: number
  delivery?: "demo" | "email" | "sms"
  demoCode?: string
  status?: number
  error?: string
}

const fail = (status: number, error: string): ContractResult => ({ ok: false, status, error })

function isBuyer(user: UserRecord, contract: Contract): boolean {
  return user.id === contract.buyerId
}

/**
 * Turns a reservation hold into a sale agreement draft. The buyer named on the
 * reservation (or an admin) can convert it; repeating the call returns the same
 * contract so retries never create duplicates.
 */
export async function createContractFromReservation(reservationId: string, actor: UserRecord): Promise<ContractResult> {
  const [reservation] = await db.select().from(tables.reservations).where(eq(tables.reservations.id, reservationId)).limit(1)
  if (!reservation) return fail(404, "Reservation not found.")
  if (actor.role !== "admin" && reservation.userId !== actor.id) {
    return fail(403, "You can only convert your own reservation.")
  }

  const existingForReservation = async (): Promise<Contract | undefined> => {
    const [row] = await db
      .select()
      .from(tables.contracts)
      .where(eq(tables.contracts.reservationId, reservationId))
      .limit(1)
    return row ? hydrate(row) : undefined
  }

  const existing = await existingForReservation()
  if (existing) return { ok: true, contract: existing }
  if (reservation.status !== "held" && reservation.status !== "reserved") {
    return fail(409, "Only an active reservation can be converted into a contract.")
  }

  const buyer = await findUserById(reservation.userId)
  if (!buyer) return fail(409, "The buyer account on this reservation no longer exists.")

  let title = reservation.propertyTitle
  let location = reservation.unitLabel
  let image = "/images/apartment.png"
  let beds = 0
  let baths = 0
  let areaSqm = 0
  let priceEtb = 0
  let ownerId = ""
  let listingAgentId: string | null = null
  let propertySlug = ""
  let projectId: string | null = null
  let unitId: string | null = null
  const propertyId = reservation.propertyId ?? null

  if (reservation.propertyId) {
    const [property] = await db.select().from(tables.properties).where(eq(tables.properties.id, reservation.propertyId)).limit(1)
    if (!property) return fail(409, "The property on this reservation is no longer available.")
    title = property.title
    location = [property.location?.city, property.location?.subcity].filter(Boolean).join(", ")
    image = property.images?.[0] ?? image
    beds = property.bedrooms
    baths = property.bathrooms
    areaSqm = property.areaSqm
    priceEtb = Number(property.priceEtb)
    ownerId = property.ownerId
    propertySlug = property.slug ?? ""
    const [assignment] = await db
      .select()
      .from(tables.agentAssignments)
      .where(and(eq(tables.agentAssignments.propertyId, property.id), eq(tables.agentAssignments.status, "active")))
      .limit(1)
    listingAgentId = assignment?.agentUserId ?? null
  } else if (reservation.unitId) {
    const [unit] = await db.select().from(tables.units).where(eq(tables.units.id, reservation.unitId)).limit(1)
    if (!unit) return fail(409, "The unit on this reservation is no longer available.")
    const [project] = await db.select().from(tables.projects).where(eq(tables.projects.id, unit.projectId)).limit(1)
    if (!project) return fail(409, "The project on this reservation is no longer available.")
    projectId = project.id
    unitId = unit.id
    title = `${project.name} — Unit ${unit.block}-${unit.unitNumber}`
    location = [project.location?.city, project.location?.subcity].filter(Boolean).join(", ")
    image = project.images?.[0] ?? image
    beds = unit.bedrooms
    baths = unit.bathrooms
    areaSqm = unit.areaSqm
    priceEtb = Number(unit.priceEtb)
    ownerId = project.developerUserId
    propertySlug = project.slug ?? ""
  } else {
    return fail(409, "This reservation is not linked to a property or unit.")
  }

  if (!ownerId) return fail(409, "The seller for this property is not recorded.")
  if (!Number.isFinite(priceEtb) || priceEtb <= 0) return fail(409, "The property price is not set, so a contract cannot be drafted.")

  const owner = await findUserById(ownerId)
  const { priceEtb: price, reservationEtb, amountDueEtb } = draftAmounts(priceEtb, reservation.amountEtb)
  const commission: CommissionSplit = defaultCommission(Boolean(listingAgentId))

  const createdAt = nowIso()
  const completionDate = new Date(Date.now() + CONTRACT_COMPLETION_DAYS * 86_400_000).toISOString()
  const contractId = `REA-SALE-${new Date().getFullYear()}-${randomInt(1000, 10000)}`

  let row: ContractRow
  try {
    ;[row] = await db
      .insert(tables.contracts)
      .values({
        id: contractId,
        reservationId,
        propertyId,
        propertySlug,
        title,
        location,
        image,
        beds,
        baths,
        areaSqm,
        seller: owner?.name ?? "Property owner",
        ownerId,
        listingAgentId,
        buyerId: buyer.id,
        buyerName: buyer.name,
        buyerPhone: buyer.phone ?? "",
        buyerEmail: buyer.email,
        buyerIdType: "National ID",
        buyerIdentityVerified: buyer.kycStatus === "verified",
        priceEtb: price,
        reservationEtb,
        amountDueEtb,
        paymentType: "Sale agreement",
        meta: projectId ? { projectId, unitId } : null,
        contractDate: createdAt,
        completionDate,
        commission,
        status: "review",
        createdAt,
        updatedAt: createdAt,
      })
      .returning()
  } catch (error) {
    // Another request may have converted the same reservation at the same time.
    const raced = await existingForReservation()
    if (raced) return { ok: true, contract: raced }
    throw error
  }

  await recordEvent(row.id, actor.name, `Contract drafted from reservation ${reservation.id}`)
  await notify(buyer.id, "Contract ready to review", `${row.title} — review and sign contract ${row.id} to continue.`, "system")
  await createAudit(actor, "contract.created", `${row.id} · ${row.title}`, { reservationId: reservation.id })
  return { ok: true, contract: await hydrate(row) }
}

/**
 * Creates an agency mandate: the property owner authorises an agent to market the property
 * for a fee (a percentage of the sale price) over a fixed term. The agent is the signing
 * party; signing the mandate records the owner's explicit consent for the agent.
 */
export async function createAgencyMandate(
  actor: UserRecord,
  input: { propertyId?: string; agentUserId?: string; commissionPct?: number; durationMonths?: number },
): Promise<ContractResult> {
  const propertyId = (input.propertyId ?? "").trim()
  const agentUserId = (input.agentUserId ?? "").trim()
  const commissionPct = Number(input.commissionPct)
  const durationMonths = Math.round(Number(input.durationMonths))
  if (!propertyId || !agentUserId) return fail(400, "Choose a property and an agent for the mandate.")
  if (!Number.isFinite(commissionPct) || commissionPct <= 0 || commissionPct > 10) {
    return fail(400, "Enter a mandate fee between 0 and 10%.")
  }
  if (!Number.isFinite(durationMonths) || durationMonths < 1 || durationMonths > 36) {
    return fail(400, "Enter a mandate term between 1 and 36 months.")
  }

  const [property] = await db.select().from(tables.properties).where(eq(tables.properties.id, propertyId)).limit(1)
  if (!property) return fail(404, "Property not found.")
  if (actor.role !== "admin" && property.ownerId !== actor.id) {
    return fail(403, "Only the property owner can authorise an agent.")
  }

  const agent = await findUserById(agentUserId)
  if (!agent || agent.role !== "agent") return fail(409, "Choose a registered agent account.")

  const [existing] = await db
    .select()
    .from(tables.contracts)
    .where(
      and(
        eq(tables.contracts.kind, "mandate"),
        eq(tables.contracts.propertyId, propertyId),
        eq(tables.contracts.buyerId, agentUserId),
        inArray(tables.contracts.status, ["review", "signature"]),
      ),
    )
    .limit(1)
  if (existing) return { ok: true, contract: await hydrate(existing) }

  const priceEtb = Number(property.priceEtb)
  if (!Number.isFinite(priceEtb) || priceEtb <= 0) {
    return fail(409, "Set the property price before authorising an agent.")
  }
  const owner = await findUserById(property.ownerId)
  const createdAt = nowIso()
  const completionDate = new Date(Date.now() + durationMonths * 30 * 86_400_000).toISOString()
  const contractId = `REA-MANDATE-${new Date().getFullYear()}-${randomInt(1000, 10000)}`

  const [row] = await db
    .insert(tables.contracts)
    .values({
      id: contractId,
      propertyId,
      propertySlug: property.slug ?? "",
      title: property.title,
      location: [property.location?.city, property.location?.subcity].filter(Boolean).join(", "),
      image: property.images?.[0] ?? "/images/apartment.png",
      beds: property.bedrooms,
      baths: property.bathrooms,
      areaSqm: property.areaSqm,
      seller: owner?.name ?? actor.name,
      ownerId: property.ownerId,
      listingAgentId: null,
      buyerId: agent.id,
      buyerName: agent.name,
      buyerPhone: agent.phone ?? "",
      buyerEmail: agent.email,
      buyerIdType: "Agent licence",
      buyerIdentityVerified: agent.kycStatus === "verified",
      priceEtb,
      reservationEtb: 0,
      amountDueEtb: 0,
      paymentType: "Agency mandate",
      kind: "mandate",
      meta: { agentUserId: agent.id, commissionPct, durationMonths, propertyId },
      contractDate: createdAt,
      completionDate,
      commission: { ownerPct: 100 - commissionPct, listingAgentPct: commissionPct, buyerAgentPct: 0, platformPct: 0 },
      status: "review",
      createdAt,
      updatedAt: createdAt,
    })
    .returning()

  await recordEvent(row.id, actor.name, `Agency mandate drafted for ${agent.name} (${commissionPct}% for ${durationMonths} months)`)
  await notify(agent.id, "Agency mandate to sign", `${actor.name} authorised you to market ${property.title}. Review and sign mandate ${row.id}.`, "system")
  await createAudit(actor, "contract.mandate_created", `${row.id} · ${property.title}`, { agentUserId: agent.id, commissionPct, durationMonths })
  return { ok: true, contract: await hydrate(row) }
}

/** Drafts a residential lease agreement from an existing lease; the tenant signs it. */
export async function createLeaseContract(actor: UserRecord, input: { leaseId?: string }): Promise<ContractResult> {
  const leaseId = (input.leaseId ?? "").trim()
  if (!leaseId) return fail(400, "Choose a lease to draft a lease agreement.")

  const [lease] = await db.select().from(tables.leases).where(eq(tables.leases.id, leaseId)).limit(1)
  if (!lease) return fail(404, "Lease not found.")
  if (actor.role !== "admin" && lease.ownerId !== actor.id) {
    return fail(403, "Only the landlord can draft the lease agreement.")
  }

  const [existing] = await db
    .select()
    .from(tables.contracts)
    .where(and(eq(tables.contracts.kind, "lease"), sql`${tables.contracts.meta}->>'leaseId' = ${leaseId}`))
    .limit(1)
  if (existing) return { ok: true, contract: await hydrate(existing) }

  const rentEtb = Number(lease.rentEtb)
  if (!Number.isFinite(rentEtb) || rentEtb <= 0) {
    return fail(409, "The lease rent is not set, so an agreement cannot be drafted.")
  }

  const [tenant, owner, property] = await Promise.all([
    findUserById(lease.tenantId),
    findUserById(lease.ownerId),
    db
      .select()
      .from(tables.properties)
      .where(eq(tables.properties.id, lease.propertyId))
      .limit(1)
      .then((rows) => rows[0]),
  ])

  const createdAt = nowIso()
  const contractId = `REA-LEASE-${new Date().getFullYear()}-${randomInt(1000, 10000)}`
  const completionDate = lease.endDate || new Date(Date.now() + 365 * 86_400_000).toISOString()

  const [row] = await db
    .insert(tables.contracts)
    .values({
      id: contractId,
      propertyId: lease.propertyId,
      propertySlug: property?.slug ?? "",
      title: `${lease.propertyTitle}${lease.unitLabel ? ` — ${lease.unitLabel}` : ""}`,
      location: property ? [property.location?.city, property.location?.subcity].filter(Boolean).join(", ") : "",
      image: property?.images?.[0] ?? "/images/apartment.png",
      beds: property?.bedrooms ?? 0,
      baths: property?.bathrooms ?? 0,
      areaSqm: property?.areaSqm ?? 0,
      seller: owner?.name ?? lease.ownerName,
      ownerId: lease.ownerId,
      listingAgentId: lease.agentUserId ?? null,
      buyerId: lease.tenantId,
      buyerName: lease.tenantName,
      buyerPhone: tenant?.phone ?? "",
      buyerEmail: tenant?.email ?? "",
      buyerIdType: "National ID",
      buyerIdentityVerified: tenant?.kycStatus === "verified",
      priceEtb: rentEtb,
      reservationEtb: Number(lease.depositEtb),
      amountDueEtb: 0,
      paymentType: "Lease agreement",
      kind: "lease",
      meta: {
        leaseId: lease.id,
        monthlyRentEtb: rentEtb,
        depositEtb: Number(lease.depositEtb),
        startDate: lease.startDate,
        endDate: lease.endDate,
        noticeDays: lease.noticeDays,
        renewalOption: lease.renewalOption,
      },
      contractDate: createdAt,
      completionDate,
      commission: { ownerPct: 100, listingAgentPct: 0, buyerAgentPct: 0, platformPct: 0 },
      status: "review",
      createdAt,
      updatedAt: createdAt,
    })
    .returning()

  await recordEvent(row.id, actor.name, `Lease agreement drafted from lease ${lease.id}`)
  await notify(lease.tenantId, "Lease agreement ready to review", `${lease.propertyTitle} — review and sign lease agreement ${row.id}.`, "system")
  await createAudit(actor, "contract.lease_created", `${row.id} · ${lease.propertyTitle}`, { leaseId: lease.id })
  return { ok: true, contract: await hydrate(row) }
}

/**
 * Creates a property offer agreement from an accepted offer. The buyer named on the offer,
 * the listing side (owner or assigned agent) or an admin may draft it. Repeating the call
 * returns the same contract so retries never create duplicates. The offer agreement completes
 * on signature (no payment step); the sale agreement follows the reservation flow.
 */
export async function createOfferAgreement(actor: UserRecord, offerId: string): Promise<ContractResult> {
  if (!offerId) return fail(400, "Choose an accepted offer.")
  const offer = await getOffer(offerId)
  if (!offer) return fail(404, "Offer not found.")
  if (offer.status !== "accepted") {
    return fail(409, "Only an accepted offer can become an offer agreement.")
  }

  const existingForOffer = async (): Promise<Contract | undefined> => {
    const [row] = await db
      .select()
      .from(tables.contracts)
      .where(and(eq(tables.contracts.kind, "offer"), sql`${tables.contracts.meta}->>'offerId' = ${offerId}`))
      .limit(1)
    return row ? hydrate(row) : undefined
  }

  const existing = await existingForOffer()
  if (existing) {
    if (actor.role !== "admin" && actor.id !== existing.ownerId && actor.id !== existing.buyerId && actor.id !== existing.listingAgentId) {
      return fail(403, "You cannot view this offer agreement.")
    }
    return { ok: true, contract: existing }
  }

  const property = await getPropertyByKey(offer.propertyId)
  if (!property) return fail(409, "The property on this offer is no longer available.")
  if (property.status === "rejected" || property.status === "archived") {
    return fail(409, "The property on this offer is no longer listed.")
  }

  const [assignment] = await db
    .select()
    .from(tables.agentAssignments)
    .where(and(eq(tables.agentAssignments.propertyId, property.id), eq(tables.agentAssignments.status, "active")))
    .limit(1)
  const listingAgentId = assignment?.agentUserId ?? null

  if (
    actor.role !== "admin" &&
    actor.id !== offer.userId &&
    actor.id !== property.ownerId &&
    actor.id !== listingAgentId
  ) {
    return fail(403, "Only the buyer or the listing side can draft this offer agreement.")
  }

  const priceEtb = Number(offer.amountEtb)
  if (!Number.isFinite(priceEtb) || priceEtb <= 0) {
    return fail(409, "The offer amount is not valid, so an agreement cannot be drafted.")
  }

  const [buyer, owner] = await Promise.all([findUserById(offer.userId), findUserById(property.ownerId)])
  if (!buyer) return fail(409, "The buyer account on this offer no longer exists.")
  if (!owner) return fail(409, "The seller for this property is not recorded.")

  const createdAt = nowIso()
  const completionDate = new Date(Date.now() + CONTRACT_COMPLETION_DAYS * 86_400_000).toISOString()
  const contractId = `REA-OFFER-${new Date().getFullYear()}-${randomInt(1000, 10000)}`

  let row: ContractRow
  try {
    ;[row] = await db
      .insert(tables.contracts)
      .values({
        id: contractId,
        propertyId: property.id,
        propertySlug: property.slug ?? "",
        title: property.title,
        location: [property.location?.city, property.location?.subcity].filter(Boolean).join(", "),
        image: property.images?.[0] ?? "/images/apartment.png",
        beds: property.bedrooms,
        baths: property.bathrooms,
        areaSqm: property.areaSqm,
        seller: owner.name,
        ownerId: property.ownerId,
        listingAgentId,
        buyerId: buyer.id,
        buyerName: buyer.name,
        buyerPhone: buyer.phone ?? "",
        buyerEmail: buyer.email,
        buyerIdType: "National ID",
        buyerIdentityVerified: buyer.kycStatus === "verified",
        priceEtb,
        reservationEtb: 0,
        amountDueEtb: priceEtb,
        paymentType: "Offer agreement",
        kind: "offer",
        meta: {
          offerId: offer.id,
          financing: offer.financing,
          offerMessage: offer.message,
        },
        contractDate: createdAt,
        completionDate,
        commission: defaultCommission(Boolean(listingAgentId)),
        status: "review",
        createdAt,
        updatedAt: createdAt,
      })
      .returning()
  } catch (error) {
    const raced = await existingForOffer()
    if (raced) return { ok: true, contract: raced }
    throw error
  }

  await recordEvent(row.id, actor.name, `Offer agreement drafted from accepted offer ${offer.id}`)
  await notify(buyer.id, "Offer agreement ready to review", `${property.title} — review and sign offer agreement ${row.id}.`, "offer")
  await notify(owner.id, "Offer agreement drafted", `${property.title} — offer agreement ${row.id} was drafted for buyer ${buyer.name}.`, "offer")
  await createAudit(actor, "contract.offer_created", `${row.id} · ${property.title}`, { offerId: offer.id })
  return { ok: true, contract: await hydrate(row) }
}

export async function markReviewed(contractId: string, user: UserRecord): Promise<ContractResult> {
  const contract = await getContract(contractId)
  if (!contract) return fail(404, "Contract not found.")
  if (!isBuyer(user, contract)) return fail(403, "Only the buyer named on this contract can review it.")
  if (contract.status !== "review") return fail(409, "This contract has already moved past review.")

  const [updated] = await db
    .update(tables.contracts)
    .set({ status: "signature", updatedAt: nowIso() })
    .where(and(eq(tables.contracts.id, contractId), eq(tables.contracts.status, "review")))
    .returning()
  if (!updated) return fail(409, "This contract has already moved past review.")

  await recordEvent(contractId, user.name, "Contract reviewed and accepted by the buyer")
  await createAudit(user, "contract.reviewed", `${contract.id} · ${contract.title}`)
  return { ok: true, contract: await hydrate(updated) }
}

export async function requestSignatureOtp(contractId: string, user: UserRecord, langInput?: SmsLanguage | string): Promise<SignatureOtpResult> {
  const lang = normalizeSmsLanguage(langInput)
  const contract = await getContract(contractId)
  if (!contract) return fail(404, "Contract not found.")
  if (!isBuyer(user, contract)) return fail(403, "Only the buyer named on this contract can sign it.")
  if (contract.status !== "signature") return fail(409, "This contract is not awaiting a signature.")

  const code = String(randomInt(0, 1_000_000)).padStart(6, "0")
  const expiresAt = Date.now() + OTP_TTL_MS
  const message = `Your EthioEstate signing code is ${code}. It expires in 5 minutes. Never share this code.`
  let delivery: "email" | "sms" | "demo" = "demo"

  if (contract.buyerEmail && emailConfigured()) {
    const result = await sendEmail({ to: contract.buyerEmail, subject: "Your EthioEstate signing code", text: message })
    if (result.delivered) delivery = "email"
  }
  if (delivery === "demo" && contract.buyerPhone && smsConfigured()) {
    const result = await sendTransactionalSms({ to: contract.buyerPhone, template: "contract_otp", lang, params: { code } })
    if (result.delivered) delivery = "sms"
  }
  // Production fails closed when no provider could deliver the code; local and preview runs
  // keep the labelled in-app demo hand-off so the flow stays testable.
  if (delivery === "demo" && process.env.NODE_ENV === "production") {
    return fail(503, "One-time code delivery is not configured for this deployment. Sign with a drawn signature instead.")
  }

  await db
    .update(tables.contracts)
    .set({
      otpHash: hashOtp(contract.id, user.id, code),
      otpExpiresAt: new Date(expiresAt).toISOString(),
      otpAttempts: 0,
      updatedAt: nowIso(),
    })
    .where(eq(tables.contracts.id, contract.id))

  if (delivery === "email") {
    return { ok: true, emailMasked: maskEmail(contract.buyerEmail), expiresAt, delivery: "email" }
  }
  if (delivery === "sms") {
    return { ok: true, phoneMasked: maskPhone(contract.buyerPhone), expiresAt, delivery: "sms" }
  }
  return { ok: true, phoneMasked: maskPhone(contract.buyerPhone), expiresAt, delivery: "demo", demoCode: code }
}

export async function signContract(
  contractId: string,
  user: UserRecord,
  input: { method: "drawn" | "otp"; signerName: string; consent: boolean; image?: string; code?: string },
): Promise<ContractResult> {
  const contract = await getContract(contractId)
  if (!contract) return fail(404, "Contract not found.")
  if (!isBuyer(user, contract)) return fail(403, "Only the buyer named on this contract can sign it.")
  if (contract.status !== "signature") return fail(409, "This contract is not awaiting a signature.")

  const signerName = (input.signerName ?? "").trim()
  if (signerName.length < 2 || signerName.length > 80) return fail(400, "Enter the full name of the signer.")
  if (signerName.toLowerCase() !== contract.buyerName.toLowerCase()) {
    return fail(400, "The signer name must match the buyer named on the contract.")
  }
  if (input.consent !== true) return fail(400, "Consent to sign electronically is required.")

  const needsPayment = contract.kind === "sale"
  const patch: Partial<typeof tables.contracts.$inferInsert> = {
    status: needsPayment ? "payment" : "completed",
    paymentDueAt: needsPayment ? new Date(Date.now() + PAYMENT_WINDOW_MS).toISOString() : null,
    otpHash: null,
    otpExpiresAt: null,
    otpAttempts: 0,
    updatedAt: nowIso(),
  }

  if (input.method === "drawn") {
    const image = input.image ?? ""
    if (!image.startsWith("data:image/png;base64,") || image.length > 600_000) {
      return fail(400, "Draw your signature before signing the contract.")
    }
    Object.assign(patch, { signatureMethod: "drawn", signatureImage: image, signerName, signedAt: nowIso() })
  } else if (input.method === "otp") {
    const [challenge] = await db
      .select({
        otpHash: tables.contracts.otpHash,
        otpExpiresAt: tables.contracts.otpExpiresAt,
        otpAttempts: tables.contracts.otpAttempts,
      })
      .from(tables.contracts)
      .where(eq(tables.contracts.id, contractId))
      .limit(1)
    if (!challenge?.otpHash || !challenge.otpExpiresAt) return fail(400, "Request a one-time code first.")
    if (Date.now() > new Date(challenge.otpExpiresAt).getTime()) {
      await db.update(tables.contracts).set({ otpHash: null, otpExpiresAt: null, otpAttempts: 0 }).where(eq(tables.contracts.id, contractId))
      return fail(400, "That one-time code has expired. Request a new one.")
    }
    if (challenge.otpAttempts >= OTP_MAX_ATTEMPTS) {
      await db.update(tables.contracts).set({ otpHash: null, otpExpiresAt: null, otpAttempts: 0 }).where(eq(tables.contracts.id, contractId))
      return fail(429, "Too many incorrect attempts. Request a new code.")
    }
    const code = (input.code ?? "").trim()
    if (!/^\d{6}$/.test(code) || hashOtp(contractId, user.id, code) !== challenge.otpHash) {
      await db
        .update(tables.contracts)
        .set({ otpAttempts: challenge.otpAttempts + 1 })
        .where(eq(tables.contracts.id, contractId))
      return fail(400, "The one-time code is incorrect.")
    }
    Object.assign(patch, { signatureMethod: "otp", signatureImage: null, signerName, signedAt: nowIso() })
  } else {
    return fail(400, "Unsupported signature method.")
  }

  const [updated] = await db
    .update(tables.contracts)
    .set(patch)
    .where(and(eq(tables.contracts.id, contractId), eq(tables.contracts.status, "signature")))
    .returning()
  if (!updated) return fail(409, "This contract is not awaiting a signature.")

  const methodLabel = input.method === "drawn" ? "drawn signature" : "phone OTP"
  await recordEvent(contractId, signerName, `Contract signed digitally (${methodLabel})`)
  await createAudit(user, "contract.signed", `${contract.id} · ${contract.title}`)

  if (needsPayment) {
    await notify(user.id, "Contract signed", `${contract.id} is signed. Pay the remaining amount to complete the purchase.`, "system")
    if (contract.listingAgentId) {
      await notify(contract.listingAgentId, "Contract signed", `${contract.buyerName} signed ${contract.id}. Awaiting payment.`, "system")
    }
  } else {
    const label = contract.kind === "lease" ? "Lease agreement" : "Agency mandate"
    await recordEvent(contractId, signerName, `${label} signed — now active`)
    await notify(user.id, `${label} signed`, `${contract.id} is signed and now active.`, "system")
    await notify(contract.ownerId, `${label} signed`, `${contract.buyerName} signed ${contract.id}. It is now active.`, "system")
    if (contract.kind === "mandate") await activateMandateAssignment(contract)
  }
  return { ok: true, contract: await hydrate(updated) }
}

/** Signing a mandate gives the owner's consent: record the agent's active assignment on the property. */
async function activateMandateAssignment(contract: Contract): Promise<void> {
  if (!contract.propertyId) return
  try {
    const [existing] = await db
      .select()
      .from(tables.agentAssignments)
      .where(
        and(
          eq(tables.agentAssignments.propertyId, contract.propertyId),
          eq(tables.agentAssignments.agentUserId, contract.buyerId),
          eq(tables.agentAssignments.status, "active"),
        ),
      )
      .limit(1)
    if (existing) return
    const meta = contract.meta as { commissionPct?: number } | undefined
    await db.insert(tables.agentAssignments).values({
      id: nextId("assign"),
      propertyId: contract.propertyId,
      propertyTitle: contract.title,
      agentUserId: contract.buyerId,
      agentName: contract.buyerName,
      ownerId: contract.ownerId,
      commissionPercent: meta?.commissionPct ?? contract.commission.listingAgentPct,
      status: "active",
      createdAt: nowIso(),
    })
    await recordEvent(contract.id, "System", `Agent assignment activated for ${contract.buyerName}`)
  } catch (error) {
    console.error("[v0] mandate assignment activation failed", error)
  }
}

/**
 * Creates and settles the four-party commission split for a completed sale contract.
 * Idempotent: a contract only ever produces one split (keyed by contract id as dealId).
 */
async function settleContractCommission(contract: Contract, actor: UserRecord): Promise<void> {
  try {
    const [existing] = await db
      .select({ id: tables.commissionSplits.id })
      .from(tables.commissionSplits)
      .where(eq(tables.commissionSplits.dealId, contract.id))
      .limit(1)
    if (existing) return

    // Every party must have a wallet user id, otherwise its share can never be credited.
    // The platform share goes to the platform admin wallet. A buyer-agent share is only split out
    // when the contract records a buyer agent; otherwise it stays with the owner.
    const [platformAdmin] = await db
      .select({ id: tables.users.id })
      .from(tables.users)
      .where(eq(tables.users.role, "admin"))
      .orderBy(asc(tables.users.id))
      .limit(1)
    const meta = (contract.meta ?? {}) as Record<string, unknown>
    const buyerAgentCandidate = typeof meta.buyerAgentId === "string" ? meta.buyerAgentId : typeof meta.buyerAgentUserId === "string" ? meta.buyerAgentUserId : ""
    let buyerAgentId: string | null = null
    let buyerAgentName = "Buyer agent"
    if (buyerAgentCandidate) {
      const agent = await findUserById(buyerAgentCandidate)
      if (agent) {
        buyerAgentId = agent.id
        buyerAgentName = agent.name
      }
    }

    let ownerPct = contract.commission.ownerPct
    let listingPct = contract.listingAgentId ? contract.commission.listingAgentPct : 0
    let buyerPct = buyerAgentId ? contract.commission.buyerAgentPct : 0
    let platformPct = platformAdmin ? contract.commission.platformPct : 0
    ownerPct += contract.commission.listingAgentPct - listingPct
    ownerPct += contract.commission.buyerAgentPct - buyerPct
    ownerPct += contract.commission.platformPct - platformPct

    const parties = [
      { role: "owner", name: contract.seller || "Owner", userId: contract.ownerId, percent: ownerPct },
      { role: "listing_agent", name: "Listing agent", userId: contract.listingAgentId, percent: listingPct },
      { role: "buyer_agent", name: buyerAgentName, userId: buyerAgentId, percent: buyerPct },
      { role: "platform", name: "EthioEstate platform", userId: platformAdmin?.id ?? null, percent: platformPct },
    ].filter((party) => party.percent > 0 && Boolean(party.userId))

    if (parties.length === 0) return
    const split = await createCommissionSplit(
      {
        dealId: contract.id,
        propertyId: contract.propertyId,
        propertyTitle: contract.title,
        salePriceEtb: contract.priceEtb,
        commissionPercent: 100,
        grossEtb: contract.priceEtb,
        parties,
      },
      actor,
    )

    // Off-plan / project unit deals pay the four parties as construction milestones complete.
    // Other deals settle in one payout as before.
    const [contractLink] = await db
      .select({
        meta: tables.contracts.meta,
        reservationId: tables.contracts.reservationId,
        status: tables.contracts.status,
        priceEtb: tables.contracts.priceEtb,
        reservationEtb: tables.contracts.reservationEtb,
        paymentAmountEtb: tables.contracts.paymentAmountEtb,
      })
      .from(tables.contracts)
      .where(eq(tables.contracts.id, contract.id))
      .limit(1)
    let projectId = typeof contractLink?.meta?.projectId === "string" ? contractLink.meta.projectId : null
    if (!projectId && contractLink?.reservationId) {
      const [reservation] = await db
        .select({ projectId: tables.reservations.projectId })
        .from(tables.reservations)
        .where(eq(tables.reservations.id, contractLink.reservationId))
        .limit(1)
      projectId = reservation?.projectId ?? null
    }
    if (projectId) {
      const [milestoneCount] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(tables.projectMilestones)
        .where(eq(tables.projectMilestones.projectId, projectId))
      if ((milestoneCount?.count ?? 0) > 0) {
        await releaseProjectMilestoneCommissions(projectId, actor)
        return
      }
    }
    // Only recorded receipts count as verified received funds for the release cap.
    const verifiedReceivedEtb =
      contractLink?.status === "completed"
        ? Number(contractLink.paymentAmountEtb ?? 0) + Number(contractLink.reservationEtb ?? 0)
        : 0
    await settleCommissionSplit(split.id, actor, {
      verifiedReceivedEtb,
      totalPriceEtb: Number(contractLink?.priceEtb ?? contract.priceEtb),
    })
  } catch (error) {
    console.error("[v0] automatic commission split failed", error)
  }
}

export async function payContract(contractId: string, user: UserRecord, input: { method?: string }): Promise<ContractResult> {
  const contract = await getContract(contractId)
  if (!contract) return fail(404, "Contract not found.")
  if (!isBuyer(user, contract)) return fail(403, "Only the buyer named on this contract can pay it.")
  if (contract.kind !== "sale") return fail(409, "This agreement does not require a completion payment.")
  if (contract.status !== "payment") return fail(409, "This contract is not awaiting payment.")
  if (contract.paymentDueAt && Date.now() > new Date(contract.paymentDueAt).getTime()) {
    return fail(409, "The payment window for this contract has expired.")
  }

  const method = PAYMENT_METHODS.find((item) => item === input.method)
  if (!method) return fail(400, "Choose one of the supported payment methods.")

  // The amount always comes from the server record; client-supplied values are ignored.
  const amountEtb = contract.amountDueEtb
  if (!Number.isInteger(amountEtb) || amountEtb <= 0) return fail(409, "The amount due on this contract is invalid.")

  const reference = `EE-${Date.now().toString(36).toUpperCase()}`
  const [updated] = await db
    .update(tables.contracts)
    .set({
      status: "completed",
      paymentMethod: method,
      paymentAmountEtb: amountEtb,
      paymentReference: reference,
      paidAt: nowIso(),
      updatedAt: nowIso(),
    })
    .where(and(eq(tables.contracts.id, contractId), eq(tables.contracts.status, "payment")))
    .returning()
  if (!updated) return fail(409, "This contract is not awaiting payment.")

  await recordEvent(contractId, user.name, `Payment received via ${method} (${reference})`)
  await createAudit(user, "contract.payment_received", `${contract.id} · ${method} · ETB ${amountEtb.toLocaleString("en-US")}`)
  await notify(user.id, "Payment received", `${reference}: ETB ${amountEtb.toLocaleString("en-US")} received for ${contract.id}.`, "system")
  await notify(contract.ownerId, "Sale payment received", `${contract.id} completed. Escrow releases funds after the commission split.`, "system")
  if (contract.listingAgentId) {
    await notify(contract.listingAgentId, "Sale payment received", `${contract.id} completed. Commission follows the four-party split.`, "system")
  }
  await settleContractCommission(contract, user)
  return { ok: true, contract: await hydrate(updated) }
}

