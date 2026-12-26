import { createHash, randomInt } from "node:crypto"
import { createAudit, notify, type UserRecord } from "@/lib/data-store"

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

export interface CommissionSplit {
  ownerPct: number
  listingAgentPct: number
  buyerAgentPct: number
  platformPct: number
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

const documents: ContractDocument[] = [
  { id: "sale-agreement", name: "Sale Agreement (Draft)", size: "PDF · 1.2 MB" },
  { id: "title-deed", name: "Property Title (Carta)", size: "PDF · 0.8 MB" },
  { id: "terms", name: "Terms and Conditions", size: "PDF · 0.4 MB" },
]

const globalContractStore = globalThis as typeof globalThis & {
  __ethioEstateContracts?: Contract[]
  __ethioEstateOtpChallenges?: Map<string, { hash: string; expiresAt: number; attempts: number }>
}

const contracts: Contract[] =
  globalContractStore.__ethioEstateContracts ?? (globalContractStore.__ethioEstateContracts = seedContracts())

const otpChallenges =
  globalContractStore.__ethioEstateOtpChallenges ??
  (globalContractStore.__ethioEstateOtpChallenges = new Map())

function seedContracts(): Contract[] {
  return [
    {
      id: "REA-SALE-2026-0148",
      propertySlug: "3-bedroom-apartment-bole",
      title: "Apartment – Bole",
      location: "Addis Ababa, Bole",
      image: "/images/apartment.png",
      beds: 3,
      baths: 2,
      areaSqm: 120,
      seller: "ABC Property PLC",
      ownerId: "u-owner",
      listingAgentId: "u-agent",
      buyerId: "u-buyer",
      buyerName: "Abebe Kebede",
      buyerPhone: "+251 911 234 567",
      buyerIdType: "National ID",
      buyerIdentityVerified: true,
      priceEtb: 18_500_000,
      reservationEtb: 1_850_000,
      amountDueEtb: 16_650_000,
      paymentType: "Bank / Mobile / Card",
      contractDate: "2026-12-23T09:00:00.000Z",
      completionDate: "2027-01-30T09:00:00.000Z",
      documents,
      commission: { ownerPct: 96, listingAgentPct: 1.5, buyerAgentPct: 1.5, platformPct: 1 },
      status: "review",
      events: [
        {
          id: "e-1",
          at: "2026-12-23T09:00:00.000Z",
          actor: "EthioEstate",
          label: "Contract drafted from accepted offer and reservation payment",
        },
      ],
    },
    {
      id: "REA-LEASE-2026-0092",
      propertySlug: "modern-apartment-gerji",
      title: "2 Bedroom Apartment – Gerji",
      location: "Addis Ababa, Gerji",
      image: "/images/townhouse.png",
      beds: 2,
      baths: 1,
      areaSqm: 84,
      seller: "Sunrise Real Estate",
      ownerId: "u-owner",
      listingAgentId: "u-agent",
      buyerId: "u-buyer",
      buyerName: "Abebe Kebede",
      buyerPhone: "+251 911 234 567",
      buyerIdType: "National ID",
      buyerIdentityVerified: true,
      priceEtb: 840_000,
      reservationEtb: 70_000,
      amountDueEtb: 770_000,
      paymentType: "Mobile money",
      contractDate: "2026-11-04T09:00:00.000Z",
      completionDate: "2026-11-12T09:00:00.000Z",
      documents,
      commission: { ownerPct: 96, listingAgentPct: 2, buyerAgentPct: 1, platformPct: 1 },
      status: "completed",
      signature: {
        method: "drawn",
        signerName: "Abebe Kebede",
        signedAt: "2026-11-05T10:12:00.000Z",
      },
      payment: {
        method: "Telebirr",
        amountEtb: 770_000,
        reference: "EE-M8Z4K1QP",
        paidAt: "2026-11-05T10:20:00.000Z",
      },
      paymentDueAt: "2026-11-06T10:12:00.000Z",
      events: [
        { id: "e-2", at: "2026-11-04T09:00:00.000Z", actor: "EthioEstate", label: "Lease mandate drafted" },
        { id: "e-3", at: "2026-11-05T10:12:00.000Z", actor: "Abebe Kebede", label: "Contract signed digitally" },
        { id: "e-4", at: "2026-11-05T10:20:00.000Z", actor: "Abebe Kebede", label: "Payment received via Telebirr" },
      ],
    },
  ]
}

const now = () => new Date().toISOString()

function pushEvent(contract: Contract, actor: string, label: string) {
  contract.events.push({ id: `e-${contract.events.length + 1}-${Date.now().toString(36)}`, at: now(), actor, label })
}

export function maskPhone(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, "")
  if (digits.length <= 4) return "••••"
  const head = digits.slice(0, 6)
  const tail = digits.slice(-2)
  return `${head} •• ••• ${tail}`
}

function hashCode(contractId: string, userId: string, code: string) {
  return createHash("sha256").update(`${contractId}:${userId}:${code}`).digest("hex")
}

export function getContract(id: string): Contract | undefined {
  return contracts.find((contract) => contract.id === id)
}

export function toContractView(contract: Contract): ContractView {
  const { ownerId: _ownerId, listingAgentId: _listingAgentId, ...view } = contract
  return view
}

export function buyerContracts(buyerId: string): Contract[] {
  return contracts.filter((contract) => contract.buyerId === buyerId)
}

/** Buyers see their own contracts, listing agents see theirs, admins see everything. */
export function canViewContract(user: UserRecord, contract: Contract): boolean {
  if (user.role === "admin") return true
  if (contract.buyerId === user.id) return true
  if (contract.listingAgentId && contract.listingAgentId === user.id) return true
  return contract.ownerId === user.id
}

export function listContractsFor(user: UserRecord): Contract[] {
  return contracts.filter((contract) => canViewContract(user, contract))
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

export async function markReviewed(contractId: string, user: UserRecord): Promise<ContractResult> {
  const contract = getContract(contractId)
  if (!contract) return fail(404, "Contract not found.")
  if (!isBuyer(user, contract)) return fail(403, "Only the buyer named on this contract can review it.")
  if (contract.status !== "review") return fail(409, "This contract has already moved past review.")

  contract.status = "signature"
  pushEvent(contract, user.name, "Contract reviewed and accepted by the buyer")
  await createAudit(user, "contract.reviewed", `${contract.id} · ${contract.title}`)
  return { ok: true, contract }
}

export function requestSignatureOtp(contractId: string, user: UserRecord): SignatureOtpResult {
  const contract = getContract(contractId)
  if (!contract) return fail(404, "Contract not found.")
  if (!isBuyer(user, contract)) return fail(403, "Only the buyer named on this contract can sign it.")
  if (contract.status !== "signature") return fail(409, "This contract is not awaiting a signature.")

  const code = String(randomInt(0, 1_000_000)).padStart(6, "0")
  const expiresAt = Date.now() + OTP_TTL_MS
  otpChallenges.set(`${contract.id}:${user.id}`, {
    hash: hashCode(contract.id, user.id, code),
    expiresAt,
    attempts: 0,
  })

  // No SMS gateway is connected in this environment (a listed external dependency),
  // so the code is returned for the in-app demo hand-off instead of being texted.
  return { ok: true, phoneMasked: maskPhone(contract.buyerPhone), expiresAt, delivery: "demo", demoCode: code }
}

export async function signContract(
  contractId: string,
  user: UserRecord,
  input: { method: "drawn" | "otp"; signerName: string; consent: boolean; image?: string; code?: string }
): Promise<ContractResult> {
  const contract = getContract(contractId)
  if (!contract) return fail(404, "Contract not found.")
  if (!isBuyer(user, contract)) return fail(403, "Only the buyer named on this contract can sign it.")
  if (contract.status !== "signature") return fail(409, "This contract is not awaiting a signature.")

  const signerName = (input.signerName ?? "").trim()
  if (signerName.length < 2 || signerName.length > 80) return fail(400, "Enter the full name of the signer.")
  if (signerName.toLowerCase() !== contract.buyerName.toLowerCase()) {
    return fail(400, "The signer name must match the buyer named on the contract.")
  }
  if (input.consent !== true) return fail(400, "Consent to sign electronically is required.")

  if (input.method === "drawn") {
    const image = input.image ?? ""
    if (!image.startsWith("data:image/png;base64,") || image.length > 600_000) {
      return fail(400, "Draw your signature before signing the contract.")
    }
    contract.signature = { method: "drawn", signerName, image, signedAt: now() }
  } else if (input.method === "otp") {
    const key = `${contract.id}:${user.id}`
    const challenge = otpChallenges.get(key)
    if (!challenge) return fail(400, "Request a one-time code first.")
    if (Date.now() > challenge.expiresAt) {
      otpChallenges.delete(key)
      return fail(400, "That one-time code has expired. Request a new one.")
    }
    if (challenge.attempts >= OTP_MAX_ATTEMPTS) {
      otpChallenges.delete(key)
      return fail(429, "Too many incorrect attempts. Request a new code.")
    }
    const code = (input.code ?? "").trim()
    if (!/^\d{6}$/.test(code) || hashCode(contract.id, user.id, code) !== challenge.hash) {
      challenge.attempts += 1
      return fail(400, "The one-time code is incorrect.")
    }
    otpChallenges.delete(key)
    contract.signature = { method: "otp", signerName, signedAt: now() }
  } else {
    return fail(400, "Unsupported signature method.")
  }

  contract.status = "payment"
  contract.paymentDueAt = new Date(Date.now() + PAYMENT_WINDOW_MS).toISOString()
  pushEvent(contract, signerName, `Contract signed digitally (${contract.signature.method === "drawn" ? "drawn signature" : "phone OTP"})`)
  await createAudit(user, "contract.signed", `${contract.id} · ${contract.title}`)
  await notify(user.id, "Contract signed", `${contract.id} is signed. Pay the remaining amount to complete the purchase.`, "system")
  if (contract.listingAgentId) {
    await notify(contract.listingAgentId, "Contract signed", `${contract.buyerName} signed ${contract.id}. Awaiting payment.`, "system")
  }
  return { ok: true, contract }
}

export async function payContract(
  contractId: string,
  user: UserRecord,
  input: { method?: string }
): Promise<ContractResult> {
  const contract = getContract(contractId)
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
  contract.payment = { method, amountEtb, reference, paidAt: now() }
  contract.status = "completed"
  pushEvent(contract, user.name, `Payment received via ${method} (${reference})`)
  await createAudit(user, "contract.payment_received", `${contract.id} · ${method} · ETB ${amountEtb.toLocaleString("en-US")}`)
  await notify(user.id, "Payment received", `${reference}: ETB ${amountEtb.toLocaleString("en-US")} received for ${contract.id}.`, "system")
  await notify(contract.ownerId, "Sale payment received", `${contract.id} completed. Escrow releases funds after the commission split.`, "system")
  if (contract.listingAgentId) {
    await notify(contract.listingAgentId, "Sale payment received", `${contract.id} completed. Commission will follow the four-party split.`, "system")
  }
  return { ok: true, contract }
}

export function commissionAmounts(contract: Pick<Contract, "priceEtb" | "commission">) {
  const { ownerPct, listingAgentPct, buyerAgentPct, platformPct } = contract.commission
  const share = (pct: number) => Math.round((contract.priceEtb * pct) / 100)
  return {
    owner: share(ownerPct),
    listingAgent: share(listingAgentPct),
    buyerAgent: share(buyerAgentPct),
    platform: share(platformPct),
  }
}
