import { createHash, randomBytes } from "node:crypto"
import { and, asc, desc, eq, gte, ilike, inArray, isNotNull, lt, ne, or, sql, type SQL } from "drizzle-orm"
import { db } from "@/lib/db"
import * as tables from "@/lib/db/schema"
import { hashPassword } from "@/lib/password"
import { AUDIT_GENESIS_HASH, auditHash } from "@/lib/audit-chain"
import { distanceMeters, imageFingerprint, listingFingerprint } from "@/lib/listing-fingerprint"
import type { EthiopianAddressLocation } from "@/lib/ethiopian-address"
import type { PanoramaScene, PropertyDetail, PropertyModel, PropertyVideo } from "./property-details"

/* -------------------------------------------------------------------------- */
/*                                    types                                   */
/* -------------------------------------------------------------------------- */

export type PropertyLocation = EthiopianAddressLocation

export interface PropertyAgent {
  id: string
  name: string
  agency: string
  phone: string
  email: string
}

export interface PropertyMedia {
  panoramas?: PanoramaScene[]
  video?: PropertyVideo | null
  model?: PropertyModel | null
  floorPlans?: { id: string; label: string; src: string }[]
}

export type PropertyStatus = "published" | "pending_review" | "sold" | "rented" | "rejected" | "archived"

export interface Property {
  id: string
  slug?: string | null
  title: string
  description: string
  purpose: "sale" | "rent"
  propertyType: "house" | "apartment" | "condo" | "land" | "commercial" | "villa"
  status: PropertyStatus
  priceEtb: number
  priceUsd?: number
  location: PropertyLocation
  lat?: number
  lng?: number
  bedrooms: number
  bathrooms: number
  areaSqm: number
  yearBuilt?: number
  images: string[]
  amenities: string[]
  features?: string[]
  media?: PropertyMedia | null
  detail?: PropertyDetail | null
  featured: boolean
  cartaVerified: boolean
  cartaId?: string
  viewsCount: number
  ownerId: string
  agent: PropertyAgent
  locationPrivacy?: "exact" | "approximate"
  lastVerifiedAt?: string
  proofOfLifeDueAt?: string
  duplicateOfId?: string | null
  fingerprint?: string | null
  createdAt: string
  updatedAt: string
}

export interface Inquiry {
  id: string
  propertyId: string
  propertyTitle: string
  userId: string
  userName: string
  userEmail: string
  userPhone: string
  message: string
  status: "new" | "contacted" | "appointment_scheduled" | "closed"
  createdAt: string
}

export interface Appointment {
  id: string
  propertyId: string
  propertyTitle: string
  userId: string
  userName: string
  userEmail: string
  userPhone: string
  date: string
  timeSlot: string
  type: "in-person" | "virtual-tour"
  status: "pending" | "confirmed" | "completed" | "cancelled"
  createdAt: string
}

export interface KycSubmission {
  id: string
  userId: string
  userName: string
  userRole: string
  idType: "national_id" | "passport" | "resident_id"
  idNumber: string
  documentUrl: string
  status: "pending" | "verified" | "rejected"
  submittedAt: string
  reviewedAt?: string
  notes?: string
}

export interface DeveloperProject {
  id: string
  slug?: string | null
  developerUserId: string
  name: string
  description: string
  location: PropertyLocation
  totalUnits: number
  unitsSold: number
  unitsAvailable: number
  priceFromEtb: number
  completionDate: string
  status: "pre-construction" | "under-construction" | "completed"
  images: string[]
  createdAt: string
}

export type UnitStatus = "available" | "held" | "reserved" | "sold"

export interface Unit {
  id: string
  projectId: string
  block: string
  floor: number
  unitNumber: string
  unitType: string
  bedrooms: number
  bathrooms: number
  areaSqm: number
  priceEtb: number
  status: UnitStatus
  holdExpiresAt?: string | null
  heldBy?: string | null
  createdAt: string
}

export interface User {
  id: string
  name: string
  email: string
  phone?: string
  role: "buyer" | "owner" | "agent" | "developer" | "admin"
  isVerified: boolean
  kycStatus: "none" | "pending" | "verified" | "rejected"
  agency?: string
  accountType?: "individual" | "company"
  companyName?: string
  createdAt: string
}

export interface UserRecord extends User {
  passwordHash: string
  mfaEnabled?: boolean
  mfaSecret?: string | null
  mfaRecoveryCodes?: string[] | null
  referredByCode?: string | null
}

export type NotificationKind =
  | "inquiry"
  | "appointment"
  | "kyc"
  | "system"
  | "lease"
  | "payment"
  | "offer"
  | "review"
  | "chat"
  | "reservation"
  | "agent"
  | "subscription"

export interface Notification {
  id: string
  userId: string
  title: string
  message: string
  kind: NotificationKind
  read: boolean
  createdAt: string
}

export interface AuditLog {
  id: string
  actorId: string
  actorName: string
  action: string
  target: string
  detail?: Record<string, unknown> | null
  createdAt: string
  seq?: number | null
  prevHash?: string | null
  hash?: string | null
}

export const LEAD_STAGES = [
  "new",
  "contacted",
  "qualified",
  "viewing",
  "negotiation",
  "closed_won",
  "closed_lost",
] as const

export type LeadStage = (typeof LEAD_STAGES)[number]

export interface Lead {
  id: string
  name: string
  email?: string | null
  phone?: string | null
  source: string
  stage: string
  propertyId?: string | null
  propertyTitle?: string | null
  ownerId: string
  agentUserId?: string | null
  referralCode?: string | null
  valueEtb?: number | null
  notes: string
  createdAt: string
  updatedAt: string
}

export interface AgentApplication {
  id: string
  agentUserId: string
  agentName: string
  targetType: string
  targetId: string
  targetName: string
  message: string
  status: "pending" | "approved" | "rejected" | "withdrawn"
  decidedBy?: string | null
  decidedAt?: string | null
  createdAt: string
}

export interface AgentAssignment {
  id: string
  propertyId: string
  propertyTitle: string
  agentUserId: string
  agentName: string
  ownerId: string
  commissionPercent?: number | null
  status: "active" | "revoked"
  createdAt: string
}

export interface Collaboration {
  id: string
  fromAgentId: string
  fromAgentName: string
  toAgentId: string
  toAgentName: string
  propertyId?: string | null
  propertyTitle?: string | null
  message: string
  splitPercent: number
  status: "pending" | "accepted" | "declined"
  createdAt: string
}

export type OfferStatus = "submitted" | "countered" | "accepted" | "declined" | "withdrawn"

export interface Offer {
  id: string
  propertyId: string
  propertyTitle: string
  userId: string
  userName: string
  userEmail: string
  amountEtb: number
  financing: "cash" | "mortgage" | "installment"
  message: string
  status: OfferStatus
  counterAmountEtb?: number | null
  updatedAt?: string | null
  createdAt: string
}

/* -------------------------------------------------------------------------- */
/*                                   helpers                                  */
/* -------------------------------------------------------------------------- */

export function nextId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}${randomBytes(3).toString("hex")}`
}

export const nowIso = () => new Date().toISOString()

const isUniqueViolation = (error: unknown): boolean => {
  const code = (error as { code?: string } | null)?.code
  return code === "23505"
}

const isoPlusDays = (days: number, from = Date.now()) => new Date(from + days * 86_400_000).toISOString()

/** Listings are flagged for re-confirmation after 14 days and expire after 30 days without one. */
export const FRESHNESS_FLAG_DAYS = 14
export const FRESHNESS_EXPIRY_DAYS = 30

/* -------------------------------------------------------------------------- */
/*                                    users                                   */
/* -------------------------------------------------------------------------- */

type UserRow = typeof tables.users.$inferSelect

function toUserRecord(row: UserRow): UserRecord {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone ?? undefined,
    role: row.role as User["role"],
    isVerified: row.isVerified,
    kycStatus: row.kycStatus as User["kycStatus"],
    agency: row.agency ?? undefined,
    accountType: (row.accountType as "individual" | "company" | undefined) ?? "individual",
    companyName: row.companyName ?? undefined,
    createdAt: row.createdAt,
    passwordHash: row.passwordHash,
    mfaEnabled: row.mfaEnabled,
    mfaSecret: row.mfaSecret,
    mfaRecoveryCodes: row.mfaRecoveryCodes,
    referredByCode: row.referredByCode ?? null,
  }
}

export function publicUser(record: UserRecord): User {
  const { passwordHash: _passwordHash, mfaEnabled: _mfaEnabled, mfaSecret: _mfaSecret, mfaRecoveryCodes: _codes, ...rest } =
    record
  return rest
}

export async function findUserByEmail(email: string): Promise<UserRecord | undefined> {
  const [row] = await db
    .select()
    .from(tables.users)
    .where(sql`lower(${tables.users.email}) = lower(${email})`)
    .limit(1)
  return row ? toUserRecord(row) : undefined
}

export async function findUserById(id: string): Promise<UserRecord | undefined> {
  const [row] = await db.select().from(tables.users).where(eq(tables.users.id, id)).limit(1)
  return row ? toUserRecord(row) : undefined
}

export async function listUsers(): Promise<UserRecord[]> {
  const rows = await db.select().from(tables.users).orderBy(desc(tables.users.createdAt))
  return rows.map(toUserRecord)
}

export async function createUser(input: {
  name: string
  email: string
  phone?: string
  role: User["role"]
  isVerified?: boolean
  kycStatus?: User["kycStatus"]
  agency?: string
  accountType?: "individual" | "company"
  companyName?: string | null
  password: string
  referredByCode?: string | null
}): Promise<UserRecord> {
  const passwordHash = await hashPassword(input.password)
  const [row] = await db
    .insert(tables.users)
    .values({
      id: nextId("u"),
      name: input.name,
      email: input.email.toLowerCase(),
      phone: input.phone ?? null,
      role: input.role,
      isVerified: input.isVerified ?? false,
      kycStatus: input.kycStatus ?? "none",
      agency: input.agency ?? null,
      accountType: input.accountType ?? "individual",
      companyName: input.companyName ?? null,
      referredByCode: input.referredByCode ?? null,
      createdAt: nowIso(),
      passwordHash,
    })
    .returning()
  return toUserRecord(row)
}

export type UserPatch = Partial<
  Pick<UserRecord, "name" | "phone" | "role" | "isVerified" | "kycStatus" | "agency" | "companyName" | "mfaEnabled" | "mfaSecret" | "mfaRecoveryCodes">
>

export async function updateUser(id: string, patch: UserPatch): Promise<UserRecord | undefined> {
  const values: Partial<typeof tables.users.$inferInsert> = {}
  if (patch.name !== undefined) values.name = patch.name
  if (patch.phone !== undefined) values.phone = patch.phone ?? null
  if (patch.role !== undefined) values.role = patch.role
  if (patch.isVerified !== undefined) values.isVerified = patch.isVerified
  if (patch.kycStatus !== undefined) values.kycStatus = patch.kycStatus
  if (patch.agency !== undefined) values.agency = patch.agency ?? null
  if (patch.companyName !== undefined) values.companyName = patch.companyName ?? null
  if (patch.mfaEnabled !== undefined) values.mfaEnabled = patch.mfaEnabled
  if (patch.mfaSecret !== undefined) values.mfaSecret = patch.mfaSecret ?? null
  if (patch.mfaRecoveryCodes !== undefined) values.mfaRecoveryCodes = patch.mfaRecoveryCodes ?? null
  if (Object.keys(values).length === 0) return findUserById(id)
  const [row] = await db.update(tables.users).set(values).where(eq(tables.users.id, id)).returning()
  return row ? toUserRecord(row) : undefined
}

/* -------------------------------------------------------------------------- */
/*                                  sessions                                  */
/* -------------------------------------------------------------------------- */

export const SESSION_COOKIE = "ee_session"
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000

export async function createSession(userId: string): Promise<string> {
  const token = randomBytes(32).toString("hex")
  const now = Date.now()
  await db.insert(tables.sessions).values({
    token,
    userId,
    createdAt: new Date(now).toISOString(),
    expiresAt: new Date(now + SESSION_TTL_MS).toISOString(),
  })
  return token
}

export async function destroySession(token?: string | null): Promise<void> {
  if (!token) return
  await db.delete(tables.sessions).where(eq(tables.sessions.token, token))
}

export async function userFromToken(token?: string | null): Promise<UserRecord | undefined> {
  if (!token) return undefined
  const [row] = await db.select().from(tables.sessions).where(eq(tables.sessions.token, token)).limit(1)
  if (!row) return undefined
  if (row.expiresAt <= nowIso()) {
    await db.delete(tables.sessions).where(eq(tables.sessions.token, token))
    return undefined
  }
  return findUserById(row.userId)
}

export function tokenFromRequest(request: Request): string | null {
  const authorization = request.headers.get("authorization")
  if (authorization?.startsWith("Bearer ")) {
    const bearer = authorization.slice(7).trim()
    if (bearer) return bearer
  }
  const cookieHeader = request.headers.get("cookie")
  if (!cookieHeader) return null
  for (const part of cookieHeader.split(";")) {
    const separator = part.indexOf("=")
    if (separator === -1) continue
    if (part.slice(0, separator).trim() === SESSION_COOKIE) {
      const value = part.slice(separator + 1).trim()
      return value ? decodeURIComponent(value) : null
    }
  }
  return null
}

export function userFromRequest(request: Request): Promise<UserRecord | undefined> {
  return userFromToken(tokenFromRequest(request))
}

export async function pruneExpiredSessions(): Promise<number> {
  const rows = await db.delete(tables.sessions).where(lt(tables.sessions.expiresAt, nowIso())).returning({ token: tables.sessions.token })
  return rows.length
}

/* -------------------------------------------------------------------------- */
/*                                 properties                                 */
/* -------------------------------------------------------------------------- */

type PropertyRow = typeof tables.properties.$inferSelect

function toProperty(row: PropertyRow): Property {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    purpose: row.purpose as Property["purpose"],
    propertyType: row.propertyType as Property["propertyType"],
    status: row.status as PropertyStatus,
    priceEtb: Number(row.priceEtb),
    priceUsd: row.priceUsd ?? undefined,
    location: row.location,
    lat: row.lat ?? undefined,
    lng: row.lng ?? undefined,
    bedrooms: row.bedrooms,
    bathrooms: row.bathrooms,
    areaSqm: row.areaSqm,
    yearBuilt: row.yearBuilt ?? undefined,
    images: row.images ?? [],
    amenities: row.amenities ?? [],
    features: row.features ?? [],
    media: (row.media ?? null) as PropertyMedia | null,
    detail: (row.detail ?? null) as unknown as PropertyDetail | null,
    featured: row.featured,
    cartaVerified: row.cartaVerified,
    cartaId: row.cartaId ?? undefined,
    viewsCount: row.viewsCount,
    ownerId: row.ownerId,
    agent: {
      id: (row.agent as { id?: string } | null)?.id ?? "",
      name: row.agent?.name ?? "",
      agency: (row.agent as { agency?: string } | null)?.agency ?? "",
      phone: row.agent?.phone ?? "",
      email: row.agent?.email ?? "",
    },
    locationPrivacy: row.locationPrivacy as Property["locationPrivacy"],
    lastVerifiedAt: row.lastVerifiedAt ?? undefined,
    proofOfLifeDueAt: row.proofOfLifeDueAt ?? undefined,
    duplicateOfId: row.duplicateOfId ?? null,
    fingerprint: row.fingerprint ?? null,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  }
}

export type PropertySortKey = "createdAt" | "priceEtb" | "viewsCount" | "updatedAt" | "areaSqm"

export interface PropertyFilters {
  q?: string
  location?: string
  region?: string
  subcity?: string
  neighborhood?: string
  landmark?: string
  city?: string
  zone?: string
  woreda?: string
  kebele?: string
  street?: string
  minPrice?: number
  maxPrice?: number
  minBedrooms?: number
  minBathrooms?: number
  minArea?: number
  maxArea?: number
  propertyType?: string
  purpose?: string
  status?: PropertyStatus | "all"
  featured?: boolean
  cartaVerified?: boolean
  furnished?: boolean
  constructionStatus?: string
  has3d?: boolean
  has360?: boolean
  hasVideo?: boolean
  hasFloorPlan?: boolean
  amenities?: string[]
  lat?: number
  lng?: number
  radiusKm?: number
  minLat?: number
  maxLat?: number
  minLng?: number
  maxLng?: number
  ownerId?: string
  ids?: string[]
  sortBy?: PropertySortKey
  sortDir?: "asc" | "desc"
  limit?: number
  offset?: number
}

function propertyOrder(sortBy?: PropertySortKey, sortDir?: "asc" | "desc") {
  const dir = sortDir === "asc" ? asc : desc
  let primary
  switch (sortBy) {
    case "priceEtb":
      primary = dir(tables.properties.priceEtb)
      break
    case "viewsCount":
      primary = dir(tables.properties.viewsCount)
      break
    case "updatedAt":
      primary = dir(tables.properties.updatedAt)
      break
    case "areaSqm":
      primary = dir(tables.properties.areaSqm)
      break
    default:
      primary = dir(tables.properties.createdAt)
  }
  return [primary, asc(tables.properties.id)]
}

function propertyConditions(filters: PropertyFilters): SQL[] {
  const conditions: SQL[] = []
  if (filters.ownerId) conditions.push(eq(tables.properties.ownerId, filters.ownerId))
  if (filters.ids) {
    const match = or(inArray(tables.properties.id, filters.ids), inArray(tables.properties.slug, filters.ids))
    if (match) conditions.push(match)
  }
  if (filters.status && filters.status !== "all") conditions.push(eq(tables.properties.status, filters.status))
  if (filters.purpose) conditions.push(eq(tables.properties.purpose, filters.purpose))
  if (filters.propertyType) conditions.push(eq(tables.properties.propertyType, filters.propertyType))
  if (typeof filters.featured === "boolean") conditions.push(eq(tables.properties.featured, filters.featured))
  if (typeof filters.cartaVerified === "boolean") conditions.push(eq(tables.properties.cartaVerified, filters.cartaVerified))
  if (typeof filters.minPrice === "number" && Number.isFinite(filters.minPrice)) {
    conditions.push(gte(tables.properties.priceEtb, filters.minPrice))
  }
  if (typeof filters.maxPrice === "number" && Number.isFinite(filters.maxPrice)) {
    conditions.push(sql`${tables.properties.priceEtb} <= ${filters.maxPrice}`)
  }
  if (typeof filters.minBedrooms === "number" && Number.isFinite(filters.minBedrooms)) {
    conditions.push(gte(tables.properties.bedrooms, filters.minBedrooms))
  }
  if (typeof filters.minBathrooms === "number" && Number.isFinite(filters.minBathrooms)) {
    conditions.push(gte(tables.properties.bathrooms, filters.minBathrooms))
  }
  if (typeof filters.minArea === "number" && Number.isFinite(filters.minArea)) {
    conditions.push(gte(tables.properties.areaSqm, filters.minArea))
  }
  if (typeof filters.maxArea === "number" && Number.isFinite(filters.maxArea)) {
    conditions.push(sql`${tables.properties.areaSqm} <= ${filters.maxArea}`)
  }
  if (filters.region) {
    conditions.push(sql`lower(coalesce(${tables.properties.location}->>'region', '')) = lower(${filters.region})`)
  }
  if (filters.city) {
    conditions.push(sql`lower(coalesce(${tables.properties.location}->>'city', '')) = lower(${filters.city})`)
  }
  if (filters.subcity) {
    conditions.push(sql`lower(coalesce(${tables.properties.location}->>'subcity', '')) = lower(${filters.subcity})`)
  }
  if (filters.neighborhood) {
    conditions.push(sql`lower(coalesce(${tables.properties.location}->>'neighborhood', '')) = lower(${filters.neighborhood})`)
  }
  if (filters.zone) {
    conditions.push(sql`lower(coalesce(${tables.properties.location}->>'zone', '')) = lower(${filters.zone})`)
  }
  if (filters.woreda) {
    conditions.push(sql`lower(coalesce(${tables.properties.location}->>'woreda', '')) = lower(${filters.woreda})`)
  }
  if (filters.kebele) {
    conditions.push(sql`lower(coalesce(${tables.properties.location}->>'kebele', '')) = lower(${filters.kebele})`)
  }
  if (filters.street) {
    conditions.push(sql`lower(coalesce(${tables.properties.location}->>'address', '')) = lower(${filters.street})`)
  }
  if (filters.landmark) {
    conditions.push(sql`lower(coalesce(${tables.properties.location}->>'landmark', '')) ilike ${'%' + filters.landmark.toLowerCase() + '%'}`)
  }
  if (typeof filters.furnished === "boolean") {
    const clause = sql`exists (select 1 from jsonb_array_elements_text(${tables.properties.amenities}) as a where lower(a) like '%furnished%' and lower(a) not like '%unfurnished%')`
    conditions.push(filters.furnished ? clause : sql`not (${clause})`)
  }
  if (filters.constructionStatus) {
    const status = filters.constructionStatus.toLowerCase()
    conditions.push(sql`(
      case
        when coalesce(nullif(${tables.properties.detail}->>'constructionStatus', ''), '') <> '' then lower(${tables.properties.detail}->>'constructionStatus')
        when ${tables.properties.yearBuilt} is not null and ${tables.properties.yearBuilt} > extract(year from now()) then 'under_construction'
        when ${tables.properties.status} in ('sold', 'rented') then 'resale'
        when ${tables.properties.status} = 'published' then 'ready_to_move_in'
        else 'under_construction'
      end
    ) = ${status}`)
  }
  if (filters.has3d) {
    conditions.push(sql`${tables.properties.media}->'model' is not null and ${tables.properties.media}->'model' <> 'null'::jsonb`)
  }
  if (filters.has360) {
    conditions.push(sql`jsonb_array_length(coalesce(${tables.properties.media}->'panoramas', '[]'::jsonb)) > 0`)
  }
  if (filters.hasVideo) {
    conditions.push(sql`${tables.properties.media}->'video' is not null and ${tables.properties.media}->'video' <> 'null'::jsonb`)
  }
  if (filters.hasFloorPlan) {
    conditions.push(sql`jsonb_array_length(coalesce(${tables.properties.media}->'floorPlans', '[]'::jsonb)) > 0`)
  }
  for (const amenity of filters.amenities ?? []) {
    const term = amenity.trim()
    if (!term) continue
    const safe = term.replace(/[%_]/g, "")
    if (!safe) continue
    conditions.push(
      sql`exists (select 1 from jsonb_array_elements_text(${tables.properties.amenities}) as a where lower(a) ilike ${'%' + safe.toLowerCase() + '%'})`,
    )
  }
  if (typeof filters.minLat === "number" && Number.isFinite(filters.minLat)) conditions.push(gte(tables.properties.lat, filters.minLat))
  if (typeof filters.maxLat === "number" && Number.isFinite(filters.maxLat)) {
    conditions.push(sql`${tables.properties.lat} <= ${filters.maxLat}`)
  }
  if (typeof filters.minLng === "number" && Number.isFinite(filters.minLng)) conditions.push(gte(tables.properties.lng, filters.minLng))
  if (typeof filters.maxLng === "number" && Number.isFinite(filters.maxLng)) {
    conditions.push(sql`${tables.properties.lng} <= ${filters.maxLng}`)
  }
  const q = (filters.q ?? "").trim()
  if (q) {
    const term = `%${q}%`
    const match = or(
      ilike(tables.properties.title, term),
      ilike(tables.properties.description, term),
      sql`${tables.properties.location}::text ILIKE ${term}`,
    )
    if (match) conditions.push(match)
  }
  const locationQuery = (filters.location ?? "").trim()
  if (locationQuery && locationQuery !== q) {
    const term = `%${locationQuery}%`
    const match = or(
      ilike(tables.properties.title, term),
      ilike(tables.properties.description, term),
      sql`${tables.properties.location}::text ILIKE ${term}`,
    )
    if (match) conditions.push(match)
  }
  return conditions
}

function hasRadius(filters: PropertyFilters): boolean {
  return (
    typeof filters.lat === "number" &&
    Number.isFinite(filters.lat) &&
    typeof filters.lng === "number" &&
    Number.isFinite(filters.lng) &&
    typeof filters.radiusKm === "number" &&
    Number.isFinite(filters.radiusKm) &&
    filters.radiusKm > 0
  )
}

function withRadiusBox(filters: PropertyFilters): PropertyFilters {
  if (!hasRadius(filters)) return filters
  const lat = filters.lat as number
  const lng = filters.lng as number
  const radiusKm = filters.radiusKm as number
  const dLat = radiusKm / 111
  const dLng = radiusKm / (111 * Math.max(Math.cos((lat * Math.PI) / 180), 0.01))
  return {
    ...filters,
    minLat: Math.max(filters.minLat ?? -90, lat - dLat),
    maxLat: Math.min(filters.maxLat ?? 90, lat + dLat),
    minLng: Math.max(filters.minLng ?? -180, lng - dLng),
    maxLng: Math.min(filters.maxLng ?? 180, lng + dLng),
  }
}

function withinRadius(filters: PropertyFilters, properties: Property[]): Property[] {
  if (!hasRadius(filters)) return properties
  const lat = filters.lat as number
  const lng = filters.lng as number
  const radiusKm = filters.radiusKm as number
  return properties.filter((property) => {
    if (typeof property.lat !== "number" || typeof property.lng !== "number") return false
    return distanceMeters({ lat, lng }, { lat: property.lat, lng: property.lng }) <= radiusKm * 1000
  })
}

export async function listProperties(filters: PropertyFilters = {}): Promise<Property[]> {
  if (filters.ids && filters.ids.length === 0) return []
  const scoped = withRadiusBox(filters)
  const conditions = propertyConditions(scoped)
  const limit = Math.min(Math.max(filters.limit ?? 200, 1), 500)
  const offset = Math.max(filters.offset ?? 0, 0)
  const rows = await db
    .select()
    .from(tables.properties)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(...propertyOrder(filters.sortBy, filters.sortDir))
    .limit(hasRadius(filters) ? 500 : limit)
    .offset(hasRadius(filters) ? 0 : offset)
  const properties = withinRadius(filters, rows.map(toProperty))
  return hasRadius(filters) ? properties.slice(offset, offset + limit) : properties
}

export async function listPropertiesPage(filters: PropertyFilters = {}): Promise<{ properties: Property[]; total: number }> {
  if (filters.ids && filters.ids.length === 0) return { properties: [], total: 0 }
  if (hasRadius(filters)) {
    const all = await listProperties({ ...filters, limit: 500, offset: 0 })
    const offset = Math.max(filters.offset ?? 0, 0)
    const limit = Math.min(Math.max(filters.limit ?? 12, 1), 500)
    return { properties: all.slice(offset, offset + limit), total: all.length }
  }
  const scoped = withRadiusBox(filters)
  const conditions = propertyConditions(scoped)
  const where = conditions.length ? and(...conditions) : undefined
  const limit = Math.min(Math.max(filters.limit ?? 12, 1), 500)
  const offset = Math.max(filters.offset ?? 0, 0)
  const [rows, countRows] = await Promise.all([
    db
      .select()
      .from(tables.properties)
      .where(where)
      .orderBy(...propertyOrder(filters.sortBy, filters.sortDir))
      .limit(limit)
      .offset(offset),
    db.select({ count: sql<number>`count(*)::int` }).from(tables.properties).where(where),
  ])
  return { properties: rows.map(toProperty), total: Number(countRows[0]?.count ?? 0) }
}

export async function getProperty(id: string): Promise<Property | undefined> {
  const [row] = await db.select().from(tables.properties).where(eq(tables.properties.id, id)).limit(1)
  return row ? toProperty(row) : undefined
}

export async function getPropertyByKey(key: string): Promise<Property | undefined> {
  const [row] = await db
    .select()
    .from(tables.properties)
    .where(or(eq(tables.properties.slug, key), eq(tables.properties.id, key)))
    .limit(1)
  return row ? toProperty(row) : undefined
}

export type NewProperty = Omit<Property, "id" | "createdAt" | "updatedAt" | "viewsCount"> & { id?: string }

export async function createProperty(input: NewProperty): Promise<Property> {
  const timestamp = nowIso()
  const [row] = await db
    .insert(tables.properties)
    .values({
      id: input.id ?? nextId("p"),
      slug: input.slug ?? null,
      title: input.title,
      description: input.description,
      purpose: input.purpose,
      propertyType: input.propertyType,
      status: input.status,
      priceEtb: input.priceEtb,
      priceUsd: input.priceUsd ?? null,
      location: input.location,
      lat: input.lat ?? null,
      lng: input.lng ?? null,
      bedrooms: input.bedrooms,
      bathrooms: input.bathrooms,
      areaSqm: input.areaSqm,
      yearBuilt: input.yearBuilt ?? null,
      images: input.images ?? [],
      amenities: input.amenities ?? [],
      features: input.features ?? [],
      media: (input.media ?? null) as Record<string, unknown> | null,
      detail: (input.detail ?? null) as unknown as Record<string, unknown> | null,
      featured: input.featured ?? false,
      cartaVerified: input.cartaVerified ?? false,
      cartaId: input.cartaId ?? null,
      viewsCount: 0,
      ownerId: input.ownerId,
      agent: {
        id: input.agent?.id ?? "",
        name: input.agent?.name ?? "",
        agency: input.agent?.agency ?? "",
        phone: input.agent?.phone,
        email: input.agent?.email,
      } as typeof tables.properties.$inferInsert.agent,
      locationPrivacy: input.locationPrivacy ?? "approximate",
      lastVerifiedAt: input.lastVerifiedAt ?? timestamp,
      proofOfLifeDueAt: input.proofOfLifeDueAt ?? isoPlusDays(FRESHNESS_FLAG_DAYS),
      duplicateOfId: input.duplicateOfId ?? null,
      fingerprint:
        input.fingerprint ??
        listingFingerprint({
          title: input.title,
          neighborhood: input.location.neighborhood,
          subcity: input.location.subcity,
          areaSqm: input.areaSqm,
          priceEtb: input.priceEtb,
          images: input.images ?? [],
        }),
      createdAt: timestamp,
      updatedAt: timestamp,
    })
    .returning()
  return toProperty(row)
}

export async function updateProperty(id: string, patch: Partial<Property>): Promise<Property | undefined> {
  const values: Partial<typeof tables.properties.$inferInsert> = {}
  if (patch.slug !== undefined) values.slug = patch.slug
  if (patch.title !== undefined) values.title = patch.title
  if (patch.description !== undefined) values.description = patch.description
  if (patch.purpose !== undefined) values.purpose = patch.purpose
  if (patch.propertyType !== undefined) values.propertyType = patch.propertyType
  if (patch.status !== undefined) values.status = patch.status
  if (patch.priceEtb !== undefined) values.priceEtb = patch.priceEtb
  if (patch.priceUsd !== undefined) values.priceUsd = patch.priceUsd ?? null
  if (patch.location !== undefined) values.location = patch.location
  if (patch.lat !== undefined) values.lat = patch.lat ?? null
  if (patch.lng !== undefined) values.lng = patch.lng ?? null
  if (patch.bedrooms !== undefined) values.bedrooms = patch.bedrooms
  if (patch.bathrooms !== undefined) values.bathrooms = patch.bathrooms
  if (patch.areaSqm !== undefined) values.areaSqm = patch.areaSqm
  if (patch.yearBuilt !== undefined) values.yearBuilt = patch.yearBuilt ?? null
  if (patch.images !== undefined) values.images = patch.images
  if (patch.amenities !== undefined) values.amenities = patch.amenities
  if (patch.features !== undefined) values.features = patch.features ?? []
  if (patch.media !== undefined) values.media = (patch.media ?? null) as Record<string, unknown> | null
  if (patch.detail !== undefined) {
    values.detail = (patch.detail ?? null) as unknown as Record<string, unknown> | null
  }
  if (patch.featured !== undefined) values.featured = patch.featured
  if (patch.cartaVerified !== undefined) values.cartaVerified = patch.cartaVerified
  if (patch.cartaId !== undefined) values.cartaId = patch.cartaId ?? null
  if (patch.ownerId !== undefined) values.ownerId = patch.ownerId
  if (patch.agent !== undefined) {
    values.agent = {
      id: patch.agent.id,
      name: patch.agent.name,
      agency: patch.agent.agency,
      phone: patch.agent.phone,
      email: patch.agent.email,
    } as typeof tables.properties.$inferInsert.agent
  }
  if (patch.locationPrivacy !== undefined) values.locationPrivacy = patch.locationPrivacy
  if (patch.lastVerifiedAt !== undefined) values.lastVerifiedAt = patch.lastVerifiedAt ?? null
  if (patch.proofOfLifeDueAt !== undefined) values.proofOfLifeDueAt = patch.proofOfLifeDueAt ?? null
  if (patch.duplicateOfId !== undefined) values.duplicateOfId = patch.duplicateOfId ?? null
  if (
    patch.title !== undefined ||
    patch.location !== undefined ||
    patch.areaSqm !== undefined ||
    patch.priceEtb !== undefined ||
    patch.images !== undefined
  ) {
    const [current] = await db.select().from(tables.properties).where(eq(tables.properties.id, id)).limit(1)
    if (current) {
      const location = patch.location ?? current.location
      values.fingerprint = listingFingerprint({
        title: patch.title ?? current.title,
        neighborhood: location.neighborhood,
        subcity: location.subcity,
        areaSqm: patch.areaSqm ?? current.areaSqm,
        priceEtb: patch.priceEtb ?? Number(current.priceEtb),
        images: patch.images ?? current.images ?? [],
      })
    }
  }
  values.updatedAt = nowIso()
  const [row] = await db.update(tables.properties).set(values).where(eq(tables.properties.id, id)).returning()
  return row ? toProperty(row) : undefined
}

export async function deleteProperty(id: string): Promise<boolean> {
  const rows = await db.delete(tables.properties).where(eq(tables.properties.id, id)).returning({ id: tables.properties.id })
  return rows.length > 0
}

export async function recordPropertyView(id: string): Promise<void> {
  await db
    .update(tables.properties)
    .set({ viewsCount: sql`${tables.properties.viewsCount} + 1` })
    .where(eq(tables.properties.id, id))
}

export interface DuplicateMatch {
  id: string
  title: string
  slug?: string | null
  priceEtb: number
  similarity: number
  reason: "same_title" | "similar_title" | "same_price" | "same_images" | "near_coordinates" | "same_fingerprint"
  distanceM?: number | null
}

const TITLE_NOISE = new Set([
  "for", "sale", "rent", "in", "the", "a", "an", "and", "of", "with", "at", "by", "on",
  "new", "luxury", "modern", "beautiful", "spacious", "perfect", "prime", "located",
])

function titleTokens(title: string): Set<string> {
  return new Set(
    title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((token) => token.length > 1 && !TITLE_NOISE.has(token)),
  )
}

function titleSimilarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0
  let shared = 0
  for (const token of a) if (b.has(token)) shared += 1
  return shared / (a.size + b.size - shared)
}

/**
 * Suspects a re-post when a listing shares the same neighbourhood and either a
 * near-identical title or a near-identical asking price with a similar title.
 */
export async function findDuplicateProperties(input: {
  title: string
  neighborhood: string
  subcity?: string
  priceEtb: number
  areaSqm?: number
  lat?: number
  lng?: number
  images?: string[]
  excludeId?: string
}): Promise<DuplicateMatch[]> {
  const conditions: SQL[] = [ne(tables.properties.status, "rejected")]
  const neighborhood = input.neighborhood.trim().toLowerCase()
  if (neighborhood) {
    conditions.push(sql`lower(coalesce(${tables.properties.location}->>'neighborhood', '')) = ${neighborhood}`)
  }
  const inputImages = imageFingerprint(input.images ?? [])
  if (input.excludeId) conditions.push(ne(tables.properties.id, input.excludeId))
  const rows = await db
    .select({
      id: tables.properties.id,
      slug: tables.properties.slug,
      title: tables.properties.title,
      priceEtb: tables.properties.priceEtb,
      lat: tables.properties.lat,
      lng: tables.properties.lng,
      images: tables.properties.images,
      fingerprint: tables.properties.fingerprint,
    })
    .from(tables.properties)
    .where(and(...conditions))
    .limit(80)

  const inputTokens = titleTokens(input.title)
  const inputNorm = input.title.trim().toLowerCase()
  const inputFingerprint = listingFingerprint({
    title: input.title,
    neighborhood: input.neighborhood,
    subcity: input.subcity,
    areaSqm: input.areaSqm,
    priceEtb: input.priceEtb,
    images: input.images,
  })
  const matches: DuplicateMatch[] = []
  for (const row of rows) {
    const similarity = titleSimilarity(inputTokens, titleTokens(row.title))
    const sameTitle = row.title.trim().toLowerCase() === inputNorm
    const priceGap = input.priceEtb > 0 ? Math.abs(Number(row.priceEtb) - input.priceEtb) / input.priceEtb : 1
    const rowImages = imageFingerprint(row.images ?? [])
    const distanceM =
      typeof input.lat === "number" && typeof input.lng === "number" && typeof row.lat === "number" && typeof row.lng === "number"
        ? distanceMeters({ lat: input.lat, lng: input.lng }, { lat: row.lat, lng: row.lng })
        : null
    let reason: DuplicateMatch["reason"] | null = null
    if (sameTitle) reason = "same_title"
    else if (inputFingerprint && row.fingerprint === inputFingerprint) reason = "same_fingerprint"
    else if (inputImages && rowImages === inputImages && similarity >= 0.2) reason = "same_images"
    else if (distanceM !== null && distanceM <= 75 && (sameTitle || similarity >= 0.3)) reason = "near_coordinates"
    else if (similarity >= 0.6) reason = "similar_title"
    else if (priceGap <= 0.05 && similarity >= 0.34) reason = "same_price"
    if (reason) {
      matches.push({
        id: row.id,
        title: row.title,
        slug: row.slug,
        priceEtb: Number(row.priceEtb),
        similarity,
        reason,
        distanceM: distanceM === null ? null : Math.round(distanceM),
      })
    }
  }
  return matches.sort((a, b) => b.similarity - a.similarity).slice(0, 5)
}

export async function confirmPropertyStillAvailable(id: string, actor: UserRecord | null): Promise<Property | undefined> {
  const timestamp = nowIso()
  const updated = await updateProperty(id, { lastVerifiedAt: timestamp, proofOfLifeDueAt: isoPlusDays(FRESHNESS_FLAG_DAYS) })
  if (updated) {
    await createAudit(actor, "listing.proof_of_life_confirmed", updated.title, { propertyId: updated.id })
  }
  return updated
}

/** Notifies owners of live listings that have passed their proof-of-life check date. */
export async function flagStaleListings(): Promise<{ flagged: number; propertyIds: string[] }> {
  const timestamp = nowIso()
  const stale = await db
    .select({ id: tables.properties.id, title: tables.properties.title, ownerId: tables.properties.ownerId })
    .from(tables.properties)
    .where(
      and(
        eq(tables.properties.status, "published"),
        sql`${tables.properties.proofOfLifeDueAt} is not null`,
        lt(tables.properties.proofOfLifeDueAt, timestamp),
      ),
    )
    .limit(100)
  for (const listing of stale) {
    await updateProperty(listing.id, { proofOfLifeDueAt: isoPlusDays(7) })
    await notify(
      listing.ownerId,
      "Confirm your listing is still available",
      `${listing.title} has passed its proof-of-life check. Confirm it is still available or mark it sold/rented.`,
      "system",
    )
    await createAudit(null, "listing.proof_of_life_flagged", listing.title, { propertyId: listing.id })
  }
  return { flagged: stale.length, propertyIds: stale.map((row) => row.id) }
}

/* -------------------------------------------------------------------------- */
/*                          developer projects & units                       */
/* -------------------------------------------------------------------------- */

type ProjectRow = typeof tables.projects.$inferSelect

function toProject(row: ProjectRow): DeveloperProject {
  return {
    id: row.id,
    slug: row.slug,
    developerUserId: row.developerUserId,
    name: row.name,
    description: row.description,
    location: row.location,
    totalUnits: row.totalUnits,
    unitsSold: row.unitsSold,
    unitsAvailable: row.unitsAvailable,
    priceFromEtb: Number(row.priceFromEtb),
    completionDate: row.completionDate,
    status: row.status as DeveloperProject["status"],
    images: row.images ?? [],
    createdAt: row.createdAt,
  }
}

export async function listProjects(filters: { developerUserId?: string; status?: string } = {}): Promise<DeveloperProject[]> {
  const conditions: SQL[] = []
  if (filters.developerUserId) conditions.push(eq(tables.projects.developerUserId, filters.developerUserId))
  if (filters.status) conditions.push(eq(tables.projects.status, filters.status))
  const rows = await db
    .select()
    .from(tables.projects)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(tables.projects.createdAt))
  return rows.map(toProject)
}

export async function getProject(key: string): Promise<DeveloperProject | undefined> {
  const [row] = await db
    .select()
    .from(tables.projects)
    .where(or(eq(tables.projects.id, key), eq(tables.projects.slug, key)))
    .limit(1)
  return row ? toProject(row) : undefined
}

export type NewProject = Omit<DeveloperProject, "id" | "unitsSold" | "unitsAvailable" | "totalUnits" | "createdAt"> & {
  id?: string
}

export async function createProject(input: NewProject): Promise<DeveloperProject> {
  const [row] = await db
    .insert(tables.projects)
    .values({
      id: input.id ?? nextId("pr"),
      slug: input.slug ?? null,
      developerUserId: input.developerUserId,
      name: input.name,
      description: input.description,
      location: input.location,
      totalUnits: 0,
      unitsSold: 0,
      unitsAvailable: 0,
      priceFromEtb: input.priceFromEtb,
      completionDate: input.completionDate,
      status: input.status,
      images: input.images ?? [],
      createdAt: nowIso(),
    })
    .returning()
  return toProject(row)
}

export async function updateProject(id: string, patch: Partial<DeveloperProject>): Promise<DeveloperProject | undefined> {
  const values: Partial<typeof tables.projects.$inferInsert> = {}
  if (patch.slug !== undefined) values.slug = patch.slug
  if (patch.name !== undefined) values.name = patch.name
  if (patch.description !== undefined) values.description = patch.description
  if (patch.location !== undefined) values.location = patch.location
  if (patch.priceFromEtb !== undefined) values.priceFromEtb = patch.priceFromEtb
  if (patch.completionDate !== undefined) values.completionDate = patch.completionDate
  if (patch.status !== undefined) values.status = patch.status
  if (patch.images !== undefined) values.images = patch.images
  if (Object.keys(values).length === 0) return getProject(id)
  const [row] = await db.update(tables.projects).set(values).where(eq(tables.projects.id, id)).returning()
  return row ? toProject(row) : undefined
}

export async function deleteProject(id: string): Promise<boolean> {
  await db.delete(tables.units).where(eq(tables.units.projectId, id))
  const rows = await db.delete(tables.projects).where(eq(tables.projects.id, id)).returning({ id: tables.projects.id })
  return rows.length > 0
}

/** Archives live listings that have gone FRESHNESS_EXPIRY_DAYS without an availability confirmation. */
export async function expireStaleListings(): Promise<{ expired: number; propertyIds: string[] }> {
  const cutoff = new Date(Date.now() - FRESHNESS_EXPIRY_DAYS * 86_400_000).toISOString()
  const stale = await db
    .select({ id: tables.properties.id, title: tables.properties.title, ownerId: tables.properties.ownerId })
    .from(tables.properties)
    .where(
      and(
        eq(tables.properties.status, "published"),
        sql`${tables.properties.lastVerifiedAt} is not null`,
        lt(tables.properties.lastVerifiedAt, cutoff),
      ),
    )
    .limit(100)
  for (const listing of stale) {
    await updateProperty(listing.id, { status: "archived", featured: false })
    await notify(
      listing.ownerId,
      "Listing expired — confirmation overdue",
      `${listing.title} was archived after ${FRESHNESS_EXPIRY_DAYS} days without an availability confirmation. Re-publish it from your portfolio once it is verified.`,
      "system",
    )
    await createAudit(null, "listing.freshness_expired", listing.title, { propertyId: listing.id })
  }
  return { expired: stale.length, propertyIds: stale.map((row) => row.id) }
}

/**
 * Timed fallback: a lead attributed to an agent that is still untouched after the SLA window
 * returns to the owner's queue so it is not lost to an unresponsive agent.
 */
export async function escalateUnansweredLeads(slaHours = 24): Promise<{ escalated: number; leadIds: string[] }> {
  const cutoff = new Date(Date.now() - slaHours * 3_600_000).toISOString()
  const stale = await db
    .select({
      id: tables.leads.id,
      name: tables.leads.name,
      ownerId: tables.leads.ownerId,
      agentUserId: tables.leads.agentUserId,
    })
    .from(tables.leads)
    .where(
      and(
        eq(tables.leads.stage, "new"),
        sql`${tables.leads.agentUserId} is not null`,
        lt(tables.leads.updatedAt, cutoff),
      ),
    )
    .limit(100)
  for (const lead of stale) {
    await db
      .update(tables.leads)
      .set({ agentUserId: null, updatedAt: nowIso() })
      .where(eq(tables.leads.id, lead.id))
    await notify(
      lead.ownerId,
      "Lead returned to your queue",
      `${lead.name} was not contacted by the assigned agent within ${slaHours} hours and is back in your queue.`,
      "agent",
    )
    await createAudit(null, "lead.auto_fallback", lead.name, {
      leadId: lead.id,
      previousAgentId: lead.agentUserId,
    })
  }
  return { escalated: stale.length, leadIds: stale.map((row) => row.id) }
}

/* -------------------------------------------------------------------------- */
/*                        developer projects & units                       */
/* -------------------------------------------------------------------------- */

/* ------------------------------ project milestones ------------------------------ */

export type ProjectMilestoneStatus = "planned" | "in_progress" | "completed"

export interface ProjectMilestone {
  id: string
  projectId: string
  title: string
  description: string
  status: ProjectMilestoneStatus
  plannedDate?: string | null
  completedAt?: string | null
  progressPercent: number
  sortOrder: number
  createdAt: string
}

type MilestoneRow = typeof tables.projectMilestones.$inferSelect

function toMilestone(row: MilestoneRow): ProjectMilestone {
  return {
    id: row.id,
    projectId: row.projectId,
    title: row.title,
    description: row.description,
    status: row.status as ProjectMilestoneStatus,
    plannedDate: row.plannedDate,
    completedAt: row.completedAt,
    progressPercent: row.progressPercent,
    sortOrder: row.sortOrder,
    createdAt: row.createdAt,
  }
}

export async function listProjectMilestones(projectId: string): Promise<ProjectMilestone[]> {
  const rows = await db
    .select()
    .from(tables.projectMilestones)
    .where(eq(tables.projectMilestones.projectId, projectId))
    .orderBy(asc(tables.projectMilestones.sortOrder), asc(tables.projectMilestones.createdAt))
  return rows.map(toMilestone)
}

export async function getProjectMilestone(id: string): Promise<ProjectMilestone | undefined> {
  const [row] = await db
    .select()
    .from(tables.projectMilestones)
    .where(eq(tables.projectMilestones.id, id))
    .limit(1)
  return row ? toMilestone(row) : undefined
}

export async function createProjectMilestone(input: {
  projectId: string
  title: string
  description?: string
  status?: ProjectMilestoneStatus
  plannedDate?: string | null
  progressPercent?: number
  sortOrder?: number
}): Promise<ProjectMilestone> {
  const status = input.status ?? "planned"
  const progressPercent = status === "completed" ? 100 : Math.min(100, Math.max(0, input.progressPercent ?? 0))
  const [row] = await db
    .insert(tables.projectMilestones)
    .values({
      id: nextId("ms"),
      projectId: input.projectId,
      title: input.title,
      description: input.description ?? "",
      status,
      plannedDate: input.plannedDate ?? null,
      completedAt: status === "completed" ? nowIso() : null,
      progressPercent,
      sortOrder: input.sortOrder ?? 0,
      createdAt: nowIso(),
    })
    .returning()
  return toMilestone(row)
}

export async function updateProjectMilestone(
  id: string,
  patch: Partial<Pick<ProjectMilestone, "title" | "description" | "status" | "plannedDate" | "progressPercent" | "sortOrder">>,
): Promise<ProjectMilestone | undefined> {
  const existing = await getProjectMilestone(id)
  if (!existing) return undefined
  const values: Partial<typeof tables.projectMilestones.$inferInsert> = {}
  if (patch.title !== undefined) values.title = patch.title
  if (patch.description !== undefined) values.description = patch.description
  if (patch.plannedDate !== undefined) values.plannedDate = patch.plannedDate ?? null
  if (patch.sortOrder !== undefined) values.sortOrder = patch.sortOrder
  if (patch.status !== undefined) {
    values.status = patch.status
    values.completedAt = patch.status === "completed" ? existing.completedAt ?? nowIso() : null
    values.progressPercent = patch.status === "completed" ? 100 : patch.progressPercent ?? existing.progressPercent
  }
  if (patch.progressPercent !== undefined && patch.status === undefined) {
    values.progressPercent = Math.min(100, Math.max(0, patch.progressPercent))
  }
  if (Object.keys(values).length === 0) return existing
  const [row] = await db
    .update(tables.projectMilestones)
    .set(values)
    .where(eq(tables.projectMilestones.id, id))
    .returning()
  return row ? toMilestone(row) : undefined
}

export async function deleteProjectMilestone(id: string): Promise<boolean> {
  const rows = await db
    .delete(tables.projectMilestones)
    .where(eq(tables.projectMilestones.id, id))
    .returning({ id: tables.projectMilestones.id })
  return rows.length > 0
}

type UnitRow = typeof tables.units.$inferSelect

function toUnit(row: UnitRow): Unit {
  return {
    id: row.id,
    projectId: row.projectId,
    block: row.block,
    floor: row.floor,
    unitNumber: row.unitNumber,
    unitType: row.unitType,
    bedrooms: row.bedrooms,
    bathrooms: row.bathrooms,
    areaSqm: row.areaSqm,
    priceEtb: Number(row.priceEtb),
    status: row.status as UnitStatus,
    holdExpiresAt: row.holdExpiresAt,
    heldBy: row.heldBy,
    createdAt: row.createdAt,
  }
}

export async function listUnits(projectId: string, filters: { status?: UnitStatus } = {}): Promise<Unit[]> {
  const conditions: SQL[] = [eq(tables.units.projectId, projectId)]
  if (filters.status) conditions.push(eq(tables.units.status, filters.status))
  const rows = await db
    .select()
    .from(tables.units)
    .where(and(...conditions))
    .orderBy(asc(tables.units.block), asc(tables.units.floor), asc(tables.units.unitNumber))
  return rows.map(toUnit)
}

export async function getUnit(id: string): Promise<Unit | undefined> {
  const [row] = await db.select().from(tables.units).where(eq(tables.units.id, id)).limit(1)
  return row ? toUnit(row) : undefined
}

export type NewUnit = Omit<Unit, "id" | "status" | "holdExpiresAt" | "heldBy" | "createdAt"> & { id?: string }

export async function createUnit(input: NewUnit): Promise<Unit> {
  const [row] = await db
    .insert(tables.units)
    .values({
      id: input.id ?? nextId("un"),
      projectId: input.projectId,
      block: input.block,
      floor: input.floor,
      unitNumber: input.unitNumber,
      unitType: input.unitType,
      bedrooms: input.bedrooms,
      bathrooms: input.bathrooms,
      areaSqm: input.areaSqm,
      priceEtb: input.priceEtb,
      status: "available",
      createdAt: nowIso(),
    })
    .returning()
  return toUnit(row)
}

export async function updateUnit(id: string, patch: Partial<Unit>): Promise<Unit | undefined> {
  const values: Partial<typeof tables.units.$inferInsert> = {}
  if (patch.block !== undefined) values.block = patch.block
  if (patch.floor !== undefined) values.floor = patch.floor
  if (patch.unitNumber !== undefined) values.unitNumber = patch.unitNumber
  if (patch.unitType !== undefined) values.unitType = patch.unitType
  if (patch.bedrooms !== undefined) values.bedrooms = patch.bedrooms
  if (patch.bathrooms !== undefined) values.bathrooms = patch.bathrooms
  if (patch.areaSqm !== undefined) values.areaSqm = patch.areaSqm
  if (patch.priceEtb !== undefined) values.priceEtb = patch.priceEtb
  if (patch.status !== undefined) values.status = patch.status
  if (Object.keys(values).length === 0) return getUnit(id)
  const [row] = await db.update(tables.units).set(values).where(eq(tables.units.id, id)).returning()
  return row ? toUnit(row) : undefined
}

/** Atomically claims an available unit for a short window; returns undefined when already taken. */
export async function holdUnit(id: string, userId: string, minutes = 30): Promise<Unit | undefined> {
  await releaseExpiredHolds()
  const [row] = await db
    .update(tables.units)
    .set({ status: "held", heldBy: userId, holdExpiresAt: isoPlusDays(minutes / (60 * 24)) })
    .where(and(eq(tables.units.id, id), eq(tables.units.status, "available")))
    .returning()
  return row ? toUnit(row) : undefined
}

/** Converts an active hold (same holder) or a free unit into a reservation. */
export async function reserveUnit(id: string, userId?: string): Promise<Unit | undefined> {
  await releaseExpiredHolds()
  const match = userId
    ? or(
        eq(tables.units.status, "available"),
        and(eq(tables.units.status, "held"), eq(tables.units.heldBy, userId)),
      )
    : eq(tables.units.status, "available")
  const [row] = await db
    .update(tables.units)
    .set({ status: "reserved", holdExpiresAt: null })
    .where(and(eq(tables.units.id, id), match))
    .returning()
  return row ? toUnit(row) : undefined
}

export async function markUnitSold(id: string): Promise<Unit | undefined> {
  const [row] = await db
    .update(tables.units)
    .set({ status: "sold", holdExpiresAt: null, heldBy: null })
    .where(and(eq(tables.units.id, id), inArray(tables.units.status, ["available", "reserved"])))
    .returning()
  return row ? toUnit(row) : undefined
}

export async function releaseExpiredHolds(): Promise<Unit[]> {
  const rows = await db
    .update(tables.units)
    .set({ status: "available", holdExpiresAt: null, heldBy: null })
    .where(and(eq(tables.units.status, "held"), lt(tables.units.holdExpiresAt, nowIso())))
    .returning()
  return rows.map(toUnit)
}

export async function syncProjectCounts(projectId: string): Promise<void> {
  const rows = await db
    .select({ status: tables.units.status, count: sql<number>`count(*)::int` })
    .from(tables.units)
    .where(eq(tables.units.projectId, projectId))
    .groupBy(tables.units.status)
  const total = rows.reduce((sum, row) => sum + Number(row.count), 0)
  // Until individual units are registered, the project keeps its planned totals.
  if (total === 0) return
  const sold = rows.filter((row) => row.status === "sold").reduce((sum, row) => sum + Number(row.count), 0)
  const available = rows
    .filter((row) => row.status === "available")
    .reduce((sum, row) => sum + Number(row.count), 0)
  await db
    .update(tables.projects)
    .set({ totalUnits: total, unitsSold: sold, unitsAvailable: available })
    .where(eq(tables.projects.id, projectId))
}

/* -------------------------------------------------------------------------- */
/*                          inquiries & appointments                          */
/* -------------------------------------------------------------------------- */

export async function listInquiries(filters: { userId?: string; propertyId?: string; propertyIds?: string[] } = {}): Promise<Inquiry[]> {
  const conditions: SQL[] = []
  if (filters.userId) conditions.push(eq(tables.inquiries.userId, filters.userId))
  if (filters.propertyId) conditions.push(eq(tables.inquiries.propertyId, filters.propertyId))
  if (filters.propertyIds) {
    if (filters.propertyIds.length === 0) return []
    conditions.push(inArray(tables.inquiries.propertyId, filters.propertyIds))
  }
  const rows = await db
    .select()
    .from(tables.inquiries)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(tables.inquiries.createdAt))
  return rows as unknown as Inquiry[]
}

export async function createInquiry(input: {
  propertyId: string
  propertyTitle: string
  user: UserRecord
  message: string
}): Promise<Inquiry> {
  const [row] = await db
    .insert(tables.inquiries)
    .values({
      id: nextId("in"),
      propertyId: input.propertyId,
      propertyTitle: input.propertyTitle,
      userId: input.user.id,
      userName: input.user.name,
      userEmail: input.user.email,
      userPhone: input.user.phone ?? "",
      message: input.message,
      status: "new",
      createdAt: nowIso(),
    })
    .returning()
  return row as unknown as Inquiry
}

export async function getInquiry(id: string): Promise<Inquiry | undefined> {
  const [row] = await db.select().from(tables.inquiries).where(eq(tables.inquiries.id, id)).limit(1)
  return row ? (row as unknown as Inquiry) : undefined
}

export async function updateInquiryStatus(id: string, status: Inquiry["status"]): Promise<Inquiry | undefined> {
  const [row] = await db.update(tables.inquiries).set({ status }).where(eq(tables.inquiries.id, id)).returning()
  return row ? (row as unknown as Inquiry) : undefined
}

export async function listAppointments(filters: { userId?: string; propertyIds?: string[] } = {}): Promise<Appointment[]> {
  const conditions: SQL[] = []
  if (filters.userId) conditions.push(eq(tables.appointments.userId, filters.userId))
  if (filters.propertyIds) {
    if (filters.propertyIds.length === 0) return []
    conditions.push(inArray(tables.appointments.propertyId, filters.propertyIds))
  }
  const rows = await db
    .select()
    .from(tables.appointments)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(tables.appointments.createdAt))
  return rows as unknown as Appointment[]
}

export async function createAppointment(input: {
  propertyId: string
  propertyTitle: string
  user: UserRecord
  date: string
  timeSlot: string
  type: Appointment["type"]
}): Promise<Appointment> {
  const [row] = await db
    .insert(tables.appointments)
    .values({
      id: nextId("ap"),
      propertyId: input.propertyId,
      propertyTitle: input.propertyTitle,
      userId: input.user.id,
      userName: input.user.name,
      userEmail: input.user.email,
      userPhone: input.user.phone ?? "",
      date: input.date,
      timeSlot: input.timeSlot,
      type: input.type,
      status: "pending",
      createdAt: nowIso(),
    })
    .returning()
  return row as unknown as Appointment
}

export async function getAppointment(id: string): Promise<Appointment | undefined> {
  const [row] = await db.select().from(tables.appointments).where(eq(tables.appointments.id, id)).limit(1)
  return row ? (row as unknown as Appointment) : undefined
}

export async function updateAppointmentStatus(id: string, status: Appointment["status"]): Promise<Appointment | undefined> {
  const [row] = await db.update(tables.appointments).set({ status }).where(eq(tables.appointments.id, id)).returning()
  return row ? (row as unknown as Appointment) : undefined
}

/* -------------------------------------------------------------------------- */
/*                                notifications                               */
/* -------------------------------------------------------------------------- */

/**
 * Best-effort fan-out of an in-app notification to the user's browsers (Web Push) and inbox
 * (email when a provider is configured). Never blocks or fails the notification itself.
 */
function fanOutNotification(userId: string, title: string, message: string): void {
  void (async () => {
    try {
      const [push, delivery, user] = await Promise.all([
        import("@/lib/push-store").catch(() => null),
        import("@/lib/delivery").catch(() => null),
        findUserById(userId).catch(() => null),
      ])
      if (push) {
        await push.sendPushToUser(userId, { title, body: message, url: "/customer/notifications" }).catch(() => undefined)
      }
      if (delivery && user?.email && delivery.emailConfigured()) {
        await delivery.sendEmail({ to: user.email, subject: `EthioEstate · ${title}`, text: `${message}\n\n— EthioEstate` })
      }
    } catch {
      // Delivery is best-effort; the in-app notification is already stored.
    }
  })()
}

export async function notify(userId: string, title: string, message: string, kind: Notification["kind"]): Promise<Notification> {
  const [row] = await db
    .insert(tables.notifications)
    .values({ id: nextId("n"), userId, title, message, kind, read: false, createdAt: nowIso() })
    .returning()
  fanOutNotification(userId, title, message)
  return row as unknown as Notification
}

export async function listNotifications(userId: string, limit = 50): Promise<Notification[]> {
  const rows = await db
    .select()
    .from(tables.notifications)
    .where(eq(tables.notifications.userId, userId))
    .orderBy(desc(tables.notifications.createdAt))
    .limit(Math.min(Math.max(limit, 1), 200))
  return rows as unknown as Notification[]
}

export async function markNotificationRead(id: string, userId: string): Promise<Notification | undefined> {
  const [row] = await db
    .update(tables.notifications)
    .set({ read: true })
    .where(and(eq(tables.notifications.id, id), eq(tables.notifications.userId, userId)))
    .returning()
  return row ? (row as unknown as Notification) : undefined
}

export async function markAllNotificationsRead(userId: string): Promise<void> {
  await db
    .update(tables.notifications)
    .set({ read: true })
    .where(and(eq(tables.notifications.userId, userId), eq(tables.notifications.read, false)))
}

/* -------------------------------------------------------------------------- */
/*                                    KYC                                     */
/* -------------------------------------------------------------------------- */

export async function listKycSubmissions(
  filters: { userId?: string; status?: KycSubmission["status"] } = {},
): Promise<KycSubmission[]> {
  const conditions: SQL[] = []
  if (filters.userId) conditions.push(eq(tables.kycSubmissions.userId, filters.userId))
  if (filters.status) conditions.push(eq(tables.kycSubmissions.status, filters.status))
  const rows = await db
    .select()
    .from(tables.kycSubmissions)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(tables.kycSubmissions.submittedAt))
  return rows as unknown as KycSubmission[]
}

export async function getKycSubmission(id: string): Promise<KycSubmission | undefined> {
  const [row] = await db.select().from(tables.kycSubmissions).where(eq(tables.kycSubmissions.id, id)).limit(1)
  return row ? (row as unknown as KycSubmission) : undefined
}

export async function findPendingKycForUser(userId: string): Promise<KycSubmission | undefined> {
  const [row] = await db
    .select()
    .from(tables.kycSubmissions)
    .where(and(eq(tables.kycSubmissions.userId, userId), eq(tables.kycSubmissions.status, "pending")))
    .limit(1)
  return row ? (row as unknown as KycSubmission) : undefined
}

export async function createKycSubmission(input: {
  user: UserRecord
  idType: KycSubmission["idType"]
  idNumber: string
  documentUrl: string
}): Promise<KycSubmission> {
  const [row] = await db
    .insert(tables.kycSubmissions)
    .values({
      id: nextId("kyc"),
      userId: input.user.id,
      userName: input.user.name,
      userRole: input.user.role,
      idType: input.idType,
      idNumber: input.idNumber,
      documentUrl: input.documentUrl,
      status: "pending",
      submittedAt: nowIso(),
    })
    .returning()
  return row as unknown as KycSubmission
}

export async function reviewKycSubmission(
  id: string,
  decision: "verified" | "rejected",
  reviewer: UserRecord,
  notes?: string,
): Promise<KycSubmission | undefined> {
  const [row] = await db
    .update(tables.kycSubmissions)
    .set({ status: decision, reviewedAt: nowIso(), notes: notes ?? null })
    .where(eq(tables.kycSubmissions.id, id))
    .returning()
  if (!row) return undefined
  await updateUser(row.userId, { kycStatus: decision, isVerified: decision === "verified" ? true : undefined })
  await notify(
    row.userId,
    decision === "verified" ? "Identity verified" : "Identity verification rejected",
    decision === "verified"
      ? "Your KYC documents were approved. You now have full access to listing and transaction features."
      : `Your KYC submission was rejected.${notes ? ` Reason: ${notes}` : " Please resubmit with clearer documents."}`,
    "kyc",
  )
  await createAudit(reviewer, `kyc.${decision}`, row.userName, { submissionId: id })
  return row as unknown as KycSubmission
}

/* -------------------------------------------------------------------------- */
/*                                   audit                                    */
/* -------------------------------------------------------------------------- */

/** Serialises audit writes so the hash chain has a single, well-ordered tail. */
const AUDIT_CHAIN_LOCK = 918_273_645

export async function createAudit(
  actor: UserRecord | null,
  action: string,
  target: string,
  detail?: Record<string, unknown>,
): Promise<AuditLog> {
  const id = nextId("al")
  const createdAt = nowIso()
  const actorId = actor?.id ?? "system"
  const actorName = actor?.name ?? "System"
  const row = await db.transaction(async (tx) => {
    await tx.execute(sql`SELECT pg_advisory_xact_lock(${AUDIT_CHAIN_LOCK})`)
    const [previous] = await tx
      .select({ hash: tables.auditLogs.hash, seq: tables.auditLogs.seq })
      .from(tables.auditLogs)
      .where(isNotNull(tables.auditLogs.seq))
      .orderBy(desc(tables.auditLogs.seq))
      .limit(1)
    const prevHash = previous?.hash ?? AUDIT_GENESIS_HASH
    const nextSeq = (previous?.seq ?? 0) + 1
    const hash = auditHash({ prevHash, id, actorId, actorName, action, target, detail, createdAt })
    const [inserted] = await tx
      .insert(tables.auditLogs)
      .values({
        id,
        actorId,
        actorName,
        action,
        target,
        detail: detail ?? null,
        createdAt,
        seq: nextSeq,
        prevHash,
        hash,
      })
      .returning()
    return inserted
  })
  return row as unknown as AuditLog
}

export async function listAuditLogs(limit = 100): Promise<AuditLog[]> {
  const rows = await db
    .select()
    .from(tables.auditLogs)
    .orderBy(desc(tables.auditLogs.seq))
    .limit(Math.min(Math.max(limit, 1), 500))
  return rows as unknown as AuditLog[]
}

export interface AuditChainResult {
  valid: boolean
  checked: number
  brokenAtId: string | null
}

/** Re-walks the full audit chain from the first hashed record and recomputes every digest. */
export async function verifyAuditChain(): Promise<AuditChainResult> {
  const rows = await db.select().from(tables.auditLogs).orderBy(asc(tables.auditLogs.seq))
  let expectedPrev = AUDIT_GENESIS_HASH
  let checked = 0
  for (const row of rows) {
    if (!row.hash) continue
    const expected = auditHash({
      prevHash: expectedPrev,
      id: row.id,
      actorId: row.actorId,
      actorName: row.actorName,
      action: row.action,
      target: row.target,
      detail: row.detail,
      createdAt: row.createdAt,
    })
    if (row.prevHash !== expectedPrev || row.hash !== expected) {
      return { valid: false, checked, brokenAtId: row.id }
    }
    expectedPrev = row.hash
    checked += 1
  }
  return { valid: true, checked, brokenAtId: null }
}

/* -------------------------------------------------------------------------- */
/*                                   offers                                   */
/* -------------------------------------------------------------------------- */

export async function listOffers(filters: { userId?: string; propertyId?: string; propertyIds?: string[] } = {}): Promise<Offer[]> {
  const conditions: SQL[] = []
  if (filters.userId) conditions.push(eq(tables.offers.userId, filters.userId))
  if (filters.propertyId) conditions.push(eq(tables.offers.propertyId, filters.propertyId))
  if (filters.propertyIds) {
    if (filters.propertyIds.length === 0) return []
    conditions.push(inArray(tables.offers.propertyId, filters.propertyIds))
  }
  const rows = await db
    .select()
    .from(tables.offers)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(tables.offers.createdAt))
  return rows as unknown as Offer[]
}

export async function getOffer(id: string): Promise<Offer | undefined> {
  const [row] = await db.select().from(tables.offers).where(eq(tables.offers.id, id)).limit(1)
  return row ? (row as unknown as Offer) : undefined
}

export async function createOffer(input: {
  propertyId: string
  propertyTitle: string
  user: UserRecord
  amountEtb: number
  financing: Offer["financing"]
  message: string
}): Promise<Offer> {
  const [row] = await db
    .insert(tables.offers)
    .values({
      id: nextId("o"),
      propertyId: input.propertyId,
      propertyTitle: input.propertyTitle,
      userId: input.user.id,
      userName: input.user.name,
      userEmail: input.user.email,
      amountEtb: input.amountEtb,
      financing: input.financing,
      message: input.message,
      status: "submitted",
      createdAt: nowIso(),
    })
    .returning()
  const offer = row as unknown as Offer
  await notify(input.user.id, "Offer submitted", `Your offer on ${input.propertyTitle} has been sent to the listing agent.`, "inquiry")
  return offer
}

export async function updateOfferStatus(
  id: string,
  status: OfferStatus,
  counterAmountEtb?: number | null,
): Promise<Offer | undefined> {
  const values: Partial<typeof tables.offers.$inferInsert> = { status, updatedAt: nowIso() }
  if (counterAmountEtb !== undefined) values.counterAmountEtb = counterAmountEtb
  const [row] = await db.update(tables.offers).set(values).where(eq(tables.offers.id, id)).returning()
  return row ? (row as unknown as Offer) : undefined
}

/* -------------------------------------------------------------------------- */
/*                                  favorites                                 */
/* -------------------------------------------------------------------------- */

export async function getSavedProperties(userId: string): Promise<string[]> {
  const rows = await db
    .select({ propertyId: tables.favorites.propertyId })
    .from(tables.favorites)
    .where(eq(tables.favorites.userId, userId))
    .orderBy(desc(tables.favorites.createdAt))
  return rows.map((row) => row.propertyId)
}

export async function isPropertySaved(userId: string, propertyId: string): Promise<boolean> {
  const [row] = await db
    .select({ propertyId: tables.favorites.propertyId })
    .from(tables.favorites)
    .where(and(eq(tables.favorites.userId, userId), eq(tables.favorites.propertyId, propertyId)))
    .limit(1)
  return Boolean(row)
}

export async function saveProperty(userId: string, propertyId: string): Promise<string[]> {
  await db
    .insert(tables.favorites)
    .values({ userId, propertyId, createdAt: nowIso() })
    .onConflictDoNothing()
  return getSavedProperties(userId)
}

export async function unsaveProperty(userId: string, propertyId: string): Promise<string[]> {
  await db
    .delete(tables.favorites)
    .where(and(eq(tables.favorites.userId, userId), eq(tables.favorites.propertyId, propertyId)))
  return getSavedProperties(userId)
}

/* -------------------------------------------------------------------------- */
/*                                   leads                                    */
/* -------------------------------------------------------------------------- */

export async function listLeads(ownerId?: string): Promise<Lead[]> {
  const rows = await db
    .select()
    .from(tables.leads)
    .where(ownerId ? eq(tables.leads.ownerId, ownerId) : undefined)
    .orderBy(desc(tables.leads.createdAt))
  return rows as unknown as Lead[]
}

export async function getLead(id: string): Promise<Lead | undefined> {
  const [row] = await db.select().from(tables.leads).where(eq(tables.leads.id, id)).limit(1)
  return row ? (row as unknown as Lead) : undefined
}

export async function createLead(input: {
  ownerId: string
  name: string
  email?: string
  phone?: string
  source?: string
  stage?: string
  propertyId?: string
  propertyTitle?: string
  agentUserId?: string | null
  referralCode?: string | null
  valueEtb?: number
  notes?: string
}): Promise<Lead> {
  const timestamp = nowIso()
  const [row] = await db
    .insert(tables.leads)
    .values({
      id: nextId("lead"),
      name: input.name,
      email: input.email ?? null,
      phone: input.phone ?? null,
      source: input.source ?? "website",
      stage: input.stage ?? "new",
      propertyId: input.propertyId ?? null,
      propertyTitle: input.propertyTitle ?? null,
      ownerId: input.ownerId,
      agentUserId: input.agentUserId ?? null,
      referralCode: input.referralCode ?? null,
      valueEtb: input.valueEtb ?? null,
      notes: input.notes ?? "",
      createdAt: timestamp,
      updatedAt: timestamp,
    })
    .returning()
  return row as unknown as Lead
}

export async function updateLead(id: string, patch: Partial<Lead>): Promise<Lead | undefined> {
  const values: Partial<typeof tables.leads.$inferInsert> = { updatedAt: nowIso() }
  if (patch.name !== undefined) values.name = patch.name
  if (patch.email !== undefined) values.email = patch.email ?? null
  if (patch.phone !== undefined) values.phone = patch.phone ?? null
  if (patch.source !== undefined) values.source = patch.source
  if (patch.stage !== undefined) values.stage = patch.stage
  if (patch.propertyId !== undefined) values.propertyId = patch.propertyId ?? null
  if (patch.propertyTitle !== undefined) values.propertyTitle = patch.propertyTitle ?? null
  if (patch.agentUserId !== undefined) values.agentUserId = patch.agentUserId ?? null
  if (patch.referralCode !== undefined) values.referralCode = patch.referralCode ?? null
  if (patch.valueEtb !== undefined) values.valueEtb = patch.valueEtb ?? null
  if (patch.notes !== undefined) values.notes = patch.notes
  const [row] = await db.update(tables.leads).set(values).where(eq(tables.leads.id, id)).returning()
  return row ? (row as unknown as Lead) : undefined
}

export async function deleteLead(id: string): Promise<boolean> {
  const rows = await db.delete(tables.leads).where(eq(tables.leads.id, id)).returning({ id: tables.leads.id })
  return rows.length > 0
}

/* -------------------------------------------------------------------------- */
/*                         hybrid agent collaboration                         */
/* -------------------------------------------------------------------------- */

export async function createAgentApplication(input: {
  agent: UserRecord
  targetType: string
  targetId: string
  targetName: string
  message: string
}): Promise<AgentApplication | undefined> {
  const [existing] = await db
    .select({ id: tables.agentApplications.id })
    .from(tables.agentApplications)
    .where(
      and(
        eq(tables.agentApplications.agentUserId, input.agent.id),
        eq(tables.agentApplications.targetType, input.targetType),
        eq(tables.agentApplications.targetId, input.targetId),
        eq(tables.agentApplications.status, "pending"),
      ),
    )
    .limit(1)
  if (existing) return undefined
  const [row] = await db
    .insert(tables.agentApplications)
    .values({
      id: nextId("app"),
      agentUserId: input.agent.id,
      agentName: input.agent.name,
      targetType: input.targetType,
      targetId: input.targetId,
      targetName: input.targetName,
      message: input.message,
      status: "pending",
      createdAt: nowIso(),
    })
    .returning()
  return row as unknown as AgentApplication
}

export async function listAgentApplications(
  filters: { agentUserId?: string; status?: AgentApplication["status"]; targetIds?: string[] } = {},
): Promise<AgentApplication[]> {
  const conditions: SQL[] = []
  if (filters.agentUserId) conditions.push(eq(tables.agentApplications.agentUserId, filters.agentUserId))
  if (filters.status) conditions.push(eq(tables.agentApplications.status, filters.status))
  if (filters.targetIds) {
    if (filters.targetIds.length === 0) return []
    conditions.push(inArray(tables.agentApplications.targetId, filters.targetIds))
  }
  const rows = await db
    .select()
    .from(tables.agentApplications)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(tables.agentApplications.createdAt))
  return rows as unknown as AgentApplication[]
}

export async function decideAgentApplication(
  id: string,
  decision: "approved" | "rejected",
  decider: UserRecord,
): Promise<{ application: AgentApplication; assignment?: AgentAssignment } | undefined> {
  const [row] = await db
    .update(tables.agentApplications)
    .set({ status: decision, decidedBy: decider.id, decidedAt: nowIso() })
    .where(and(eq(tables.agentApplications.id, id), eq(tables.agentApplications.status, "pending")))
    .returning()
  if (!row) return undefined
  const application = row as unknown as AgentApplication
  let assignment: AgentAssignment | undefined
  if (decision === "approved") {
    const property =
      application.targetType === "property" ? await getPropertyByKey(application.targetId) : undefined
    const project = application.targetType === "project" ? await getProject(application.targetId) : undefined
    const ownerId = property?.ownerId ?? project?.developerUserId
    if (ownerId && (property || project)) {
      assignment = await createAgentAssignment({
        propertyId: property ? property.id : application.targetId,
        propertyTitle: property?.title ?? project?.name ?? application.targetName,
        agent: { id: application.agentUserId, name: application.agentName },
        ownerId,
      })
    }
  }
  await notify(
    application.agentUserId,
    decision === "approved" ? "Agent application approved" : "Agent application declined",
    decision === "approved"
      ? `You can now represent ${application.targetName}. Leads will be routed to you automatically.`
      : `Your request to represent ${application.targetName} was declined.`,
    "system",
  )
  await createAudit(decider, `agent_application.${decision}`, application.targetName, { applicationId: id })
  return { application, assignment }
}

export async function listAgentAssignments(
  filters: { ownerId?: string; agentUserId?: string; propertyId?: string; propertyIds?: string[]; status?: AgentAssignment["status"] } = {},
): Promise<AgentAssignment[]> {
  const conditions: SQL[] = []
  if (filters.ownerId) conditions.push(eq(tables.agentAssignments.ownerId, filters.ownerId))
  if (filters.agentUserId) conditions.push(eq(tables.agentAssignments.agentUserId, filters.agentUserId))
  if (filters.propertyId) conditions.push(eq(tables.agentAssignments.propertyId, filters.propertyId))
  if (filters.propertyIds) {
    if (filters.propertyIds.length === 0) return []
    conditions.push(inArray(tables.agentAssignments.propertyId, filters.propertyIds))
  }
  if (filters.status) conditions.push(eq(tables.agentAssignments.status, filters.status))
  const rows = await db
    .select()
    .from(tables.agentAssignments)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(tables.agentAssignments.createdAt))
  return rows as unknown as AgentAssignment[]
}

export async function createAgentAssignment(input: {
  propertyId: string
  propertyTitle: string
  agent: { id: string; name: string }
  ownerId: string
  commissionPercent?: number
}): Promise<AgentAssignment> {
  const [existing] = await db
    .select()
    .from(tables.agentAssignments)
    .where(
      and(
        eq(tables.agentAssignments.propertyId, input.propertyId),
        eq(tables.agentAssignments.agentUserId, input.agent.id),
        eq(tables.agentAssignments.status, "active"),
      ),
    )
    .limit(1)
  if (existing) return existing as unknown as AgentAssignment
  const [row] = await db
    .insert(tables.agentAssignments)
    .values({
      id: nextId("as"),
      propertyId: input.propertyId,
      propertyTitle: input.propertyTitle,
      agentUserId: input.agent.id,
      agentName: input.agent.name,
      ownerId: input.ownerId,
      commissionPercent: input.commissionPercent ?? null,
      status: "active",
      createdAt: nowIso(),
    })
    .returning()
  return row as unknown as AgentAssignment
}

export async function revokeAgentAssignment(id: string): Promise<AgentAssignment | undefined> {
  const [row] = await db
    .update(tables.agentAssignments)
    .set({ status: "revoked" })
    .where(and(eq(tables.agentAssignments.id, id), eq(tables.agentAssignments.status, "active")))
    .returning()
  return row ? (row as unknown as AgentAssignment) : undefined
}

/** Picks the active agent representing a listing, used for lead routing. */
export async function findAssignedAgent(propertyId: string): Promise<AgentAssignment | undefined> {
  const [row] = await db
    .select()
    .from(tables.agentAssignments)
    .where(and(eq(tables.agentAssignments.propertyId, propertyId), eq(tables.agentAssignments.status, "active")))
    .limit(1)
  return row ? (row as unknown as AgentAssignment) : undefined
}

export async function listCollaborations(userId: string): Promise<Collaboration[]> {
  const rows = await db
    .select()
    .from(tables.collaborations)
    .where(or(eq(tables.collaborations.fromAgentId, userId), eq(tables.collaborations.toAgentId, userId)))
    .orderBy(desc(tables.collaborations.createdAt))
  return rows as unknown as Collaboration[]
}

export async function createCollaboration(input: {
  from: { id: string; name: string }
  to: { id: string; name: string }
  propertyId?: string
  propertyTitle?: string
  message: string
  splitPercent: number
}): Promise<Collaboration> {
  const [row] = await db
    .insert(tables.collaborations)
    .values({
      id: nextId("col"),
      fromAgentId: input.from.id,
      fromAgentName: input.from.name,
      toAgentId: input.to.id,
      toAgentName: input.to.name,
      propertyId: input.propertyId ?? null,
      propertyTitle: input.propertyTitle ?? null,
      message: input.message,
      splitPercent: input.splitPercent,
      status: "pending",
      createdAt: nowIso(),
    })
    .returning()
  await notify(
    input.to.id,
    "New collaboration request",
    `${input.from.name} proposed a ${input.splitPercent}/${100 - input.splitPercent} split${
      input.propertyTitle ? ` on ${input.propertyTitle}` : ""
    }.`,
    "system",
  )
  return row as unknown as Collaboration
}

export async function updateCollaborationStatus(
  id: string,
  status: Collaboration["status"],
  actor: UserRecord,
): Promise<Collaboration | undefined> {
  const [row] = await db
    .update(tables.collaborations)
    .set({ status })
    .where(
      and(
        eq(tables.collaborations.id, id),
        eq(tables.collaborations.toAgentId, actor.id),
        eq(tables.collaborations.status, "pending"),
      ),
    )
    .returning()
  if (!row) return undefined
  await notify(
    row.fromAgentId,
    status === "accepted" ? "Collaboration accepted" : "Collaboration declined",
    `${actor.name} ${status} your collaboration request${row.propertyTitle ? ` on ${row.propertyTitle}` : ""}.`,
    "system",
  )
  return row as unknown as Collaboration
}

export { isUniqueViolation }
