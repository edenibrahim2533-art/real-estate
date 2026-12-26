import { randomBytes } from "node:crypto"
import { and, desc, eq, inArray, sql } from "drizzle-orm"
import { db } from "@/lib/db"
import * as tables from "@/lib/db/schema"
import { nextId, nowIso, createAudit, type UserRecord } from "@/lib/data-store"
import { distanceMeters } from "@/lib/listing-fingerprint"
import { performanceScore } from "@/lib/agent-score"

export { performanceScore } from "@/lib/agent-score"

/* -------------------------------------------------------------------------- */
/*                                 availability                               */
/* -------------------------------------------------------------------------- */

export type AvailabilityStatus = "available" | "busy" | "offline"

export interface AgentAvailabilityRecord {
  userId: string
  status: AvailabilityStatus
  areas: string[]
  lat?: number | null
  lng?: number | null
  lastCheckInAt?: string | null
  updatedAt: string
}

export interface AgentDirectoryEntry extends AgentAvailabilityRecord {
  name: string
  agency?: string | null
  phone?: string | null
  distanceKm?: number | null
}

function toAvailability(row: typeof tables.agentAvailability.$inferSelect): AgentAvailabilityRecord {
  return {
    userId: row.userId,
    status: row.status as AvailabilityStatus,
    areas: row.areas ?? [],
    lat: row.lat,
    lng: row.lng,
    lastCheckInAt: row.lastCheckInAt,
    updatedAt: row.updatedAt,
  }
}

export async function getAgentAvailability(userId: string): Promise<AgentAvailabilityRecord | undefined> {
  const [row] = await db.select().from(tables.agentAvailability).where(eq(tables.agentAvailability.userId, userId)).limit(1)
  return row ? toAvailability(row) : undefined
}

export async function setAgentAvailability(
  userId: string,
  input: { status: AvailabilityStatus; areas?: string[]; lat?: number | null; lng?: number | null },
  actor: UserRecord | null = null,
): Promise<AgentAvailabilityRecord> {
  const timestamp = nowIso()
  const existing = await getAgentAvailability(userId)
  const values = {
    status: input.status,
    areas: input.areas ?? existing?.areas ?? [],
    lat: input.lat ?? existing?.lat ?? null,
    lng: input.lng ?? existing?.lng ?? null,
    updatedAt: timestamp,
  }
  if (existing) {
    await db.update(tables.agentAvailability).set(values).where(eq(tables.agentAvailability.userId, userId))
  } else {
    await db.insert(tables.agentAvailability).values({ userId, lastCheckInAt: null, ...values })
  }
  await createAudit(actor, "agent.availability_updated", userId, { status: input.status, areas: values.areas })
  return { userId, lastCheckInAt: existing?.lastCheckInAt ?? null, ...values }
}

export async function listAvailableAgents(
  filter: { area?: string; areas?: string[]; propertyLat?: number; propertyLng?: number } = {},
): Promise<AgentDirectoryEntry[]> {
  const rows = await db
    .select({
      availability: tables.agentAvailability,
      name: tables.users.name,
      agency: tables.users.agency,
      phone: tables.users.phone,
    })
    .from(tables.agentAvailability)
    .innerJoin(tables.users, eq(tables.users.id, tables.agentAvailability.userId))
    .where(eq(tables.agentAvailability.status, "available"))
    .limit(100)

  const terms = [filter.area, ...(filter.areas ?? [])]
    .map((term) => term?.trim().toLowerCase() ?? "")
    .filter(Boolean)
  const entries = rows
    .filter((row) => {
      if (terms.length === 0) return true
      if (
        terms.some((term) =>
          (row.availability.areas ?? []).some((area) => {
            const value = area.trim().toLowerCase()
            return value.includes(term) || term.includes(value)
          }),
        )
      ) {
        return true
      }
      const { lat, lng } = row.availability
      if (typeof lat === "number" && typeof lng === "number" && typeof filter.propertyLat === "number" && typeof filter.propertyLng === "number") {
        return distanceMeters({ lat, lng }, { lat: filter.propertyLat, lng: filter.propertyLng }) <= 25_000
      }
      return false
    })
    .map((row) => {
      const entry = toAvailability(row.availability)
      const distanceKm =
        typeof entry.lat === "number" &&
        typeof entry.lng === "number" &&
        typeof filter.propertyLat === "number" &&
        typeof filter.propertyLng === "number"
          ? distanceMeters({ lat: entry.lat, lng: entry.lng }, { lat: filter.propertyLat, lng: filter.propertyLng }) / 1000
          : null
      return { ...entry, name: row.name, agency: row.agency, phone: row.phone, distanceKm }
    })
  return entries.sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999))
}

/* -------------------------------------------------------------------------- */
/*                                  check-ins                                 */
/* -------------------------------------------------------------------------- */

export interface AgentCheckin {
  id: string
  agentUserId: string
  propertyId?: string | null
  lat?: number | null
  lng?: number | null
  accuracyM?: number | null
  kind: string
  note: string
  createdAt: string
}

export async function createAgentCheckin(
  agentUserId: string,
  input: { lat?: number | null; lng?: number | null; accuracyM?: number | null; propertyId?: string | null; kind?: string; note?: string },
  actor: UserRecord | null = null,
): Promise<AgentCheckin> {
  const createdAt = nowIso()
  const [row] = await db
    .insert(tables.agentCheckins)
    .values({
      id: nextId("chk"),
      agentUserId,
      propertyId: input.propertyId ?? null,
      lat: input.lat ?? null,
      lng: input.lng ?? null,
      accuracyM: input.accuracyM ?? null,
      kind: input.kind ?? "gps",
      note: input.note?.trim().slice(0, 280) ?? "",
      createdAt,
    })
    .returning()
  const existing = await getAgentAvailability(agentUserId)
  if (existing) {
    await db
      .update(tables.agentAvailability)
      .set({
        lastCheckInAt: createdAt,
        lat: input.lat ?? existing.lat ?? null,
        lng: input.lng ?? existing.lng ?? null,
        status: existing.status === "offline" ? "available" : existing.status,
        updatedAt: createdAt,
      })
      .where(eq(tables.agentAvailability.userId, agentUserId))
  } else {
    await db.insert(tables.agentAvailability).values({
      userId: agentUserId,
      status: "available",
      areas: [],
      lat: input.lat ?? null,
      lng: input.lng ?? null,
      lastCheckInAt: createdAt,
      updatedAt: createdAt,
    })
  }
  await createAudit(actor, "agent.gps_checkin", input.propertyId ?? "field", { lat: input.lat ?? null, lng: input.lng ?? null })
  return row as unknown as AgentCheckin
}

export async function listAgentCheckins(agentUserId: string, limit = 25): Promise<AgentCheckin[]> {
  const rows = await db
    .select()
    .from(tables.agentCheckins)
    .where(eq(tables.agentCheckins.agentUserId, agentUserId))
    .orderBy(desc(tables.agentCheckins.createdAt))
    .limit(Math.min(Math.max(limit, 1), 100))
  return rows as unknown as AgentCheckin[]
}

/* -------------------------------------------------------------------------- */
/*                          dispatch & timed fallback                         */
/* -------------------------------------------------------------------------- */

export interface DispatchCandidate {
  userId: string
  name: string
  agency?: string | null
  phone?: string | null
  status: AvailabilityStatus
  areas: string[]
  distanceKm: number | null
  performanceScore: number
  lastCheckInAt?: string | null
  rankScore: number
}

export interface DispatchPlan {
  propertyId: string
  generatedAt: string
  fallbackAfterMinutes: number
  candidates: DispatchCandidate[]
  fallback: { window: "next" | "timed"; minutes: number; note: string }
}

/** Ranks agents by proximity, area coverage, freshness of check-in and track record. */
export async function planDispatch(propertyId: string, fallbackAfterMinutes = 10): Promise<DispatchPlan | undefined> {
  const [property] = await db.select().from(tables.properties).where(eq(tables.properties.id, propertyId)).limit(1)
  if (!property) return undefined
  const available = await listAvailableAgents({
    areas: [property.location?.subcity, property.location?.neighborhood, property.location?.city].filter(
      (value): value is string => Boolean(value && value.trim()),
    ),
    propertyLat: property.lat ?? undefined,
    propertyLng: property.lng ?? undefined,
  })
  const candidates: DispatchCandidate[] = []
  for (const agent of available) {
    const performance = await getAgentPerformance(agent.userId)
    const areaMatch = agent.areas.some((area) =>
      `${property.location?.subcity ?? ""} ${property.location?.neighborhood ?? ""}`.toLowerCase().includes(area.toLowerCase()),
    )
    const freshness = agent.lastCheckInAt
      ? Math.max(0, 1 - (Date.now() - new Date(agent.lastCheckInAt).getTime()) / (24 * 60 * 60 * 1000))
      : 0
    const distanceWeight = agent.distanceKm === null ? 0.4 : Math.max(0, 1 - agent.distanceKm / 25)
    const rankScore =
      (areaMatch ? 25 : 0) + distanceWeight * 25 + freshness * 20 + performance.score * 0.3
    candidates.push({
      userId: agent.userId,
      name: agent.name,
      agency: agent.agency,
      phone: agent.phone,
      status: agent.status,
      areas: agent.areas,
      distanceKm: agent.distanceKm === null || agent.distanceKm === undefined ? null : Math.round(agent.distanceKm * 10) / 10,
      performanceScore: performance.score,
      lastCheckInAt: agent.lastCheckInAt,
      rankScore: Math.round(rankScore * 10) / 10,
    })
  }
  candidates.sort((a, b) => b.rankScore - a.rankScore)
  return {
    propertyId,
    generatedAt: nowIso(),
    fallbackAfterMinutes,
    candidates: candidates.slice(0, 8),
    fallback: {
      window: candidates.length ? "timed" : "next",
      minutes: fallbackAfterMinutes,
      note: candidates.length
        ? `If the top agent does not accept within ${fallbackAfterMinutes} minutes, escalate to the next candidate in the list.`
        : "No agent is currently available in this area — the request will be queued for the next available agent.",
    },
  }
}

/* -------------------------------------------------------------------------- */
/*                                  referrals                                 */
/* -------------------------------------------------------------------------- */

export interface Referral {
  id: string
  code: string
  ownerUserId: string
  ownerName: string
  label: string
  clicks: number
  signups: number
  conversions: number
  createdAt: string
}

function makeReferralCode(): string {
  return `EE-${randomBytes(3).toString("hex").toUpperCase()}`
}

export async function createReferral(input: { ownerUserId: string; ownerName: string; label?: string }): Promise<Referral> {
  const [row] = await db
    .insert(tables.referrals)
    .values({
      id: nextId("ref"),
      code: makeReferralCode(),
      ownerUserId: input.ownerUserId,
      ownerName: input.ownerName,
      label: input.label?.trim().slice(0, 80) ?? "",
      clicks: 0,
      signups: 0,
      conversions: 0,
      createdAt: nowIso(),
    })
    .returning()
  return row as unknown as Referral
}

export async function listReferrals(ownerUserId?: string): Promise<Referral[]> {
  const rows = await db
    .select()
    .from(tables.referrals)
    .where(ownerUserId ? eq(tables.referrals.ownerUserId, ownerUserId) : undefined)
    .orderBy(desc(tables.referrals.createdAt))
    .limit(200)
  return rows as unknown as Referral[]
}

export async function getReferralByCode(code: string): Promise<Referral | undefined> {
  const [row] = await db.select().from(tables.referrals).where(eq(tables.referrals.code, code.trim().toUpperCase())).limit(1)
  return row as unknown as Referral | undefined
}

export async function recordReferralEvent(
  code: string,
  kind: "click" | "signup" | "lead" | "deal",
  input: { actorUserId?: string; leadId?: string; valueEtb?: number } = {},
): Promise<boolean> {
  const referral = await getReferralByCode(code)
  if (!referral) return false
  await db.insert(tables.referralEvents).values({
    id: nextId("re"),
    referralCode: referral.code,
    kind,
    actorUserId: input.actorUserId ?? null,
    leadId: input.leadId ?? null,
    valueEtb: input.valueEtb ?? null,
    createdAt: nowIso(),
  })
  const patch: Partial<typeof tables.referrals.$inferInsert> = {}
  if (kind === "click") patch.clicks = referral.clicks + 1
  if (kind === "signup") patch.signups = referral.signups + 1
  if (kind === "deal") patch.conversions = referral.conversions + 1
  if (Object.keys(patch).length) {
    await db.update(tables.referrals).set(patch).where(eq(tables.referrals.id, referral.id))
  }
  return true
}

export async function listReferralEvents(code?: string): Promise<Array<{ id: string; referralCode: string; kind: string; valueEtb: number | null; createdAt: string }>> {
  const rows = await db
    .select({
      id: tables.referralEvents.id,
      referralCode: tables.referralEvents.referralCode,
      kind: tables.referralEvents.kind,
      valueEtb: tables.referralEvents.valueEtb,
      createdAt: tables.referralEvents.createdAt,
    })
    .from(tables.referralEvents)
    .where(code ? eq(tables.referralEvents.referralCode, code) : undefined)
    .orderBy(desc(tables.referralEvents.createdAt))
    .limit(200)
  return rows
}

/* -------------------------------------------------------------------------- */
/*                           agent performance score                          */
/* -------------------------------------------------------------------------- */

export interface AgentPerformance {
  agentUserId: string
  activeAssignments: number
  totalAssignments: number
  leads: number
  wonLeads: number
  pipelineValueEtb: number
  wonValueEtb: number
  checkins: number
  collaborations: number
  score: number
}

export async function getAgentPerformance(agentUserId: string): Promise<AgentPerformance> {
  const [assignments] = await db
    .select({
      total: sql<number>`count(*)::int`,
      active: sql<number>`count(*) filter (where ${tables.agentAssignments.status} = 'active')::int`,
    })
    .from(tables.agentAssignments)
    .where(eq(tables.agentAssignments.agentUserId, agentUserId))
  const assignedRows = await db
    .select({ propertyId: tables.agentAssignments.propertyId })
    .from(tables.agentAssignments)
    .where(eq(tables.agentAssignments.agentUserId, agentUserId))
  const propertyIds = assignedRows.map((row) => row.propertyId)
  let leads = 0
  let wonLeads = 0
  let pipelineValueEtb = 0
  let wonValueEtb = 0
  if (propertyIds.length) {
    const leadRows = await db
      .select({ stage: tables.leads.stage, valueEtb: tables.leads.valueEtb })
      .from(tables.leads)
      .where(inArray(tables.leads.propertyId, propertyIds))
    leads = leadRows.length
    wonLeads = leadRows.filter((row) => row.stage === "closed_won").length
    pipelineValueEtb = leadRows.reduce((sum, row) => sum + Number(row.valueEtb ?? 0), 0)
    wonValueEtb = leadRows.filter((row) => row.stage === "closed_won").reduce((sum, row) => sum + Number(row.valueEtb ?? 0), 0)
  }
  const [checkinCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(tables.agentCheckins)
    .where(eq(tables.agentCheckins.agentUserId, agentUserId))
  const [collabCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(tables.collaborations)
    .where(and(eq(tables.collaborations.fromAgentId, agentUserId)))
  const totals = {
    activeAssignments: assignments?.active ?? 0,
    totalAssignments: assignments?.total ?? 0,
    leads,
    wonLeads,
    checkins: checkinCount?.count ?? 0,
    collaborations: collabCount?.count ?? 0,
  }
  return {
    agentUserId,
    ...totals,
    pipelineValueEtb,
    wonValueEtb,
    score: performanceScore(totals),
  }
}

export async function listAgentPerformance(userIds: string[]): Promise<AgentPerformance[]> {
  const results: AgentPerformance[] = []
  for (const id of userIds) results.push(await getAgentPerformance(id))
  return results
}
