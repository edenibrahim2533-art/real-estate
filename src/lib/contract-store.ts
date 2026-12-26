import { createHash, randomInt } from "node:crypto"
import { and, asc, desc, eq, inArray, or } from "drizzle-orm"
import { db } from "@/lib/db"
import * as tables from "@/lib/db/schema"
import { createAudit, findUserById, notify, nextId, nowIso, type UserRecord } from "@/lib/data-store"
import { defaultCommission, draftAmounts, maskPhone, type CommissionSplit } from "@/lib/contract-math"

export { commissionAmounts, maskPhone } from "@/lib/contract-math"
export type { CommissionSplit } from "@/lib/contract-math"

export const PAYMENT_METHODS = ["Telebirr", "CBE Birr", "Bank Transfer", "Card"] as const
export type PaymentMethod = (typeof PAYMENT_METHODS)[number]

export type ContractStatus = "review" | "signature" | "payment" | "completed"

export interface ContractDocument {
  id: "sale-agreement" | "title-deed" | "terms"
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

type ContractRow = typeof tables.contracts.$inferSelect
type ContractEventRow = typeof tables.contractEvents.$inferSelect

function toContract(row: ContractRow, events: ContractEventRow[]): Contract {
  const contract: Contract = {
    id: row.id,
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
    buyerIdType: row.buyerIdType,
    buyerIdentityVerified: row.buyerIdentityVerified,
    priceEtb: Number(row.priceEtb),
    reservationEtb: Number(row.reservationEtb),
    amountDueEtb: Number(row.amountDueEtb),
    paymentType: row.paymentType,
    contractDate: row.contractDate,
    completionDate: row.completionDate,
    documents,
    commission: row.commission,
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
  expiresAt?: number
  delivery?: "demo"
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

export async function requestSignatureOtp(contractId: string, user: UserRecord): Promise<SignatureOtpResult> {
  const contract = await getContract(contractId)
  if (!contract) return fail(404, "Contract not found.")
  if (!isBuyer(user, contract)) return fail(403, "Only the buyer named on this contract can sign it.")
  if (contract.status !== "signature") return fail(409, "This contract is not awaiting a signature.")

  // No SMS or email gateway is connected to this deployment yet (a listed external
  // dependency), so production refuses to issue codes it could not deliver. Local and
  // preview runs keep the labelled in-app demo hand-off so the flow stays testable.
  if (process.env.NODE_ENV === "production") {
    return fail(503, "One-time code delivery is not configured for this deployment. Sign with a drawn signature instead.")
  }

  const code = String(randomInt(0, 1_000_000)).padStart(6, "0")
  const expiresAt = Date.now() + OTP_TTL_MS
  await db
    .update(tables.contracts)
    .set({
      otpHash: hashOtp(contract.id, user.id, code),
      otpExpiresAt: new Date(expiresAt).toISOString(),
      otpAttempts: 0,
      updatedAt: nowIso(),
    })
    .where(eq(tables.contracts.id, contract.id))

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

  const patch: Partial<typeof tables.contracts.$inferInsert> = {
    status: "payment",
    paymentDueAt: new Date(Date.now() + PAYMENT_WINDOW_MS).toISOString(),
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
  await notify(user.id, "Contract signed", `${contract.id} is signed. Pay the remaining amount to complete the purchase.`, "system")
  if (contract.listingAgentId) {
    await notify(contract.listingAgentId, "Contract signed", `${contract.buyerName} signed ${contract.id}. Awaiting payment.`, "system")
  }
  return { ok: true, contract: await hydrate(updated) }
}

export async function payContract(contractId: string, user: UserRecord, input: { method?: string }): Promise<ContractResult> {
  const contract = await getContract(contractId)
  if (!contract) return fail(404, "Contract not found.")
  if (!isBuyer(user, contract)) return fail(403, "Only the buyer named on this contract can pay it.")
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
    await notify(contract.listingAgentId, "Sale payment received", `${contract.id} completed. Commission will follow the four-party split.`, "system")
  }
  return { ok: true, contract: await hydrate(updated) }
}

