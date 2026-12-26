import { and, desc, eq, sql, sum } from "drizzle-orm"
import { db } from "@/lib/db"
import * as tables from "@/lib/db/schema"
import { createAudit, nextId, notify, nowIso, type UserRecord } from "@/lib/data-store"

/* -------------------------------------------------------------------------- */
/*                                  catalogues                                */
/* -------------------------------------------------------------------------- */

export const SUBSCRIPTION_PLANS = [
  { plan: "starter", name: "Starter", priceEtb: 0, period: "monthly", listings: 3, leads: 10, features: ["3 active listings", "10 leads / month", "Basic analytics"] },
  { plan: "pro", name: "Agent Pro", priceEtb: 1499, period: "monthly", listings: 15, leads: 60, features: ["15 active listings", "60 leads / month", "Verified badge review", "Priority placement"] },
  { plan: "agency", name: "Agency", priceEtb: 3999, period: "monthly", listings: 60, leads: 250, features: ["60 active listings", "250 leads / month", "Team performance reports", "SuperAgent badge"] },
  { plan: "enterprise", name: "Enterprise", priceEtb: 9999, period: "monthly", listings: 500, leads: 1500, features: ["Unlimited listings", "1,500 leads / month", "Dedicated account manager", "API access"] },
] as const

export type PlanId = (typeof SUBSCRIPTION_PLANS)[number]["plan"]

export const BOOST_TIERS = [
  { tier: "basic", name: "Basic boost", pricePerDayEtb: 99, features: ["Featured on search results"] },
  { tier: "premium", name: "Premium boost", pricePerDayEtb: 199, features: ["Featured on search", "Homepage carousel", "Top of map results"] },
  { tier: "spotlight", name: "Spotlight", pricePerDayEtb: 349, features: ["Homepage hero slot", "Featured badge", "Push notification to matched buyers"] },
] as const

export type BoostTier = (typeof BOOST_TIERS)[number]["tier"]

export const BADGES = [
  { badge: "super_agent", name: "SuperAgent", description: "Top-performing verified agent with 4.5★+ and 10+ closed deals." },
  { badge: "verified_agent", name: "Verified agent", description: "KYC and licence verified by the EthioEstate moderation team." },
  { badge: "top_seller", name: "Top seller", description: "Ranked in the top 5% of sellers this quarter." },
  { badge: "trusted_owner", name: "Trusted owner", description: "Owner with Carta-verified listings and fast response times." },
] as const

export type BadgeId = (typeof BADGES)[number]["badge"]

/* -------------------------------------------------------------------------- */
/*                                subscriptions                               */
/* -------------------------------------------------------------------------- */

export interface Subscription {
  id: string
  userId: string
  plan: string
  status: "active" | "cancelled" | "past_due"
  priceEtb: number
  period: string
  startedAt: string
  renewsAt: string
  createdAt: string
}

function toSubscription(row: typeof tables.subscriptions.$inferSelect): Subscription {
  return {
    id: row.id,
    userId: row.userId,
    plan: row.plan,
    status: row.status as Subscription["status"],
    priceEtb: Number(row.priceEtb),
    period: row.period,
    startedAt: row.startedAt,
    renewsAt: row.renewsAt,
    createdAt: row.createdAt,
  }
}

export async function listSubscriptions(userId?: string): Promise<Subscription[]> {
  const rows = await db
    .select()
    .from(tables.subscriptions)
    .where(userId ? eq(tables.subscriptions.userId, userId) : undefined)
    .orderBy(desc(tables.subscriptions.createdAt))
    .limit(200)
  return rows.map(toSubscription)
}

export async function subscribe(userId: string, plan: PlanId, actor: UserRecord | null = null): Promise<Subscription> {
  const definition = SUBSCRIPTION_PLANS.find((item) => item.plan === plan)
  if (!definition) throw new Error("Choose a valid plan.")
  const now = Date.now()
  // Cancel any other active plan so a user only holds one subscription.
  await db
    .update(tables.subscriptions)
    .set({ status: "cancelled" })
    .where(and(eq(tables.subscriptions.userId, userId), eq(tables.subscriptions.status, "active")))
  const [row] = await db
    .insert(tables.subscriptions)
    .values({
      id: nextId("sub"),
      userId,
      plan,
      status: "active",
      priceEtb: definition.priceEtb,
      period: definition.period,
      startedAt: new Date(now).toISOString(),
      renewsAt: new Date(now + 30 * 86_400_000).toISOString(),
      createdAt: new Date(now).toISOString(),
    })
    .returning()
  await notify(userId, "Subscription activated", `You are now on the ${definition.name} plan (ETB ${definition.priceEtb.toLocaleString()}/month).`, "subscription")
  await createAudit(actor, "subscription.activated", definition.name, { plan })
  return toSubscription(row)
}

export async function cancelSubscription(id: string, actor: UserRecord | null = null): Promise<Subscription | undefined> {
  const [row] = await db
    .update(tables.subscriptions)
    .set({ status: "cancelled" })
    .where(eq(tables.subscriptions.id, id))
    .returning()
  if (!row) return undefined
  await createAudit(actor, "subscription.cancelled", row.plan, { subscriptionId: id })
  return toSubscription(row)
}

/* -------------------------------------------------------------------------- */
/*                                   boosts                                   */
/* -------------------------------------------------------------------------- */

export interface Boost {
  id: string
  propertyId: string
  propertyTitle: string
  userId: string
  tier: string
  days: number
  amountEtb: number
  status: "active" | "expired" | "cancelled"
  startsAt: string
  expiresAt: string
  createdAt: string
}

function toBoost(row: typeof tables.boosts.$inferSelect): Boost {
  return {
    id: row.id,
    propertyId: row.propertyId,
    propertyTitle: row.propertyTitle,
    userId: row.userId,
    tier: row.tier,
    days: row.days,
    amountEtb: Number(row.amountEtb),
    status: row.status as Boost["status"],
    startsAt: row.startsAt,
    expiresAt: row.expiresAt,
    createdAt: row.createdAt,
  }
}

export async function listBoosts(userId?: string): Promise<Boost[]> {
  const rows = await db
    .select()
    .from(tables.boosts)
    .where(userId ? eq(tables.boosts.userId, userId) : undefined)
    .orderBy(desc(tables.boosts.createdAt))
    .limit(200)
  return rows.map(toBoost)
}

export async function createBoost(
  input: { propertyId: string; tier: BoostTier; days: number },
  actor: UserRecord | null = null,
): Promise<Boost> {
  const definition = BOOST_TIERS.find((item) => item.tier === input.tier)
  if (!definition) throw new Error("Choose a valid boost tier.")
  const days = Math.min(Math.max(Math.round(input.days), 1), 60)
  const [property] = await db.select().from(tables.properties).where(eq(tables.properties.id, input.propertyId)).limit(1)
  if (!property) throw new Error("Property not found.")
  if (actor && actor.role !== "admin" && property.ownerId !== actor.id) throw new Error("You can only boost your own listings.")
  const now = Date.now()
  const amountEtb = definition.pricePerDayEtb * days
  const [row] = await db
    .insert(tables.boosts)
    .values({
      id: nextId("boost"),
      propertyId: property.id,
      propertyTitle: property.title,
      userId: property.ownerId,
      tier: definition.tier,
      days,
      amountEtb,
      status: "active",
      startsAt: new Date(now).toISOString(),
      expiresAt: new Date(now + days * 86_400_000).toISOString(),
      createdAt: new Date(now).toISOString(),
    })
    .returning()
  await db.update(tables.properties).set({ featured: true, updatedAt: nowIso() }).where(eq(tables.properties.id, property.id))
  await notify(property.ownerId, "Boost activated", `${property.title} is boosted for ${days} days (${definition.name}).`, "subscription")
  await createAudit(actor, "boost.created", property.title, { tier: definition.tier, days, amountEtb })
  return toBoost(row)
}

export async function expireBoosts(): Promise<number> {
  const now = nowIso()
  const expired = await db
    .update(tables.boosts)
    .set({ status: "expired" })
    .where(and(eq(tables.boosts.status, "active"), sql`${tables.boosts.expiresAt} <= ${now}`))
    .returning({ id: tables.boosts.id, propertyId: tables.boosts.propertyId })
  for (const boost of expired) {
    const remaining = await db
      .select({ id: tables.boosts.id })
      .from(tables.boosts)
      .where(and(eq(tables.boosts.propertyId, boost.propertyId), eq(tables.boosts.status, "active")))
    if (remaining.length === 0) {
      await db.update(tables.properties).set({ featured: false }).where(eq(tables.properties.id, boost.propertyId))
    }
  }
  return expired.length
}

/* -------------------------------------------------------------------------- */
/*                                lead credits                                */
/* -------------------------------------------------------------------------- */

export const LEAD_CREDIT_PACKS = [
  { id: "pack_25", credits: 25, priceEtb: 1999 },
  { id: "pack_100", credits: 100, priceEtb: 6999 },
  { id: "pack_300", credits: 300, priceEtb: 17999 },
] as const

export interface CreditLedgerEntry {
  id: string
  userId: string
  delta: number
  reason: string
  reference?: string | null
  createdAt: string
}

export async function listCreditLedger(userId?: string, limit = 100): Promise<CreditLedgerEntry[]> {
  const rows = await db
    .select()
    .from(tables.creditLedger)
    .where(userId ? eq(tables.creditLedger.userId, userId) : undefined)
    .orderBy(desc(tables.creditLedger.createdAt))
    .limit(limit)
  return rows.map((row) => ({
    id: row.id,
    userId: row.userId,
    delta: row.delta,
    reason: row.reason,
    reference: row.reference,
    createdAt: row.createdAt,
  }))
}

export async function getCreditBalance(userId: string): Promise<number> {
  const [row] = await db
    .select({ total: sum(tables.creditLedger.delta) })
    .from(tables.creditLedger)
    .where(eq(tables.creditLedger.userId, userId))
  return Number(row?.total ?? 0)
}

export async function grantCredits(
  userId: string,
  delta: number,
  reason: string,
  reference?: string,
  actor: UserRecord | null = null,
): Promise<number> {
  const change = Math.round(delta)
  if (change === 0) throw new Error("Enter a non-zero credit change.")
  if (change < 0) {
    const balance = await getCreditBalance(userId)
    if (balance + change < 0) throw new Error("Not enough lead credits.")
  }
  await db.insert(tables.creditLedger).values({
    id: nextId("cr"),
    userId,
    delta: change,
    reason: reason.slice(0, 120),
    reference: reference ?? null,
    createdAt: nowIso(),
  })
  await createAudit(actor, change > 0 ? "credits.granted" : "credits.consumed", userId, { delta: change, reason })
  return getCreditBalance(userId)
}

/* -------------------------------------------------------------------------- */
/*                                  badges                                    */
/* -------------------------------------------------------------------------- */

export interface UserBadge {
  id: string
  userId: string
  badge: string
  grantedBy?: string | null
  grantedAt: string
  expiresAt?: string | null
}

export async function listBadges(userId?: string): Promise<UserBadge[]> {
  const rows = await db
    .select()
    .from(tables.userBadges)
    .where(userId ? eq(tables.userBadges.userId, userId) : undefined)
    .orderBy(desc(tables.userBadges.grantedAt))
    .limit(200)
  return rows as unknown as UserBadge[]
}

export async function grantBadge(
  userId: string,
  badge: BadgeId,
  actor: UserRecord | null = null,
  expiresAt?: string,
): Promise<UserBadge> {
  if (!BADGES.some((item) => item.badge === badge)) throw new Error("Unknown badge.")
  const existing = await db
    .select()
    .from(tables.userBadges)
    .where(and(eq(tables.userBadges.userId, userId), eq(tables.userBadges.badge, badge)))
    .limit(1)
  if (existing.length) return existing[0] as unknown as UserBadge
  const [row] = await db
    .insert(tables.userBadges)
    .values({
      id: nextId("bdg"),
      userId,
      badge,
      grantedBy: actor?.name ?? "system",
      grantedAt: nowIso(),
      expiresAt: expiresAt ?? null,
    })
    .returning()
  await notify(userId, "New badge granted", `You received the ${badge.replace(/_/g, " ")} badge.`, "agent")
  await createAudit(actor, "badge.granted", badge, { userId })
  return row as unknown as UserBadge
}

export async function revokeBadge(id: string, actor: UserRecord | null = null): Promise<boolean> {
  const rows = await db.delete(tables.userBadges).where(eq(tables.userBadges.id, id)).returning({ id: tables.userBadges.id })
  if (rows.length) await createAudit(actor, "badge.revoked", id)
  return rows.length > 0
}
