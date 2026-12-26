import { and, desc, eq, sql } from "drizzle-orm"
import { db } from "@/lib/db"
import * as tables from "@/lib/db/schema"
import { createAudit, nextId, notify, nowIso, type UserRecord } from "@/lib/data-store"

export type ReviewTarget = "agent" | "agency" | "property" | "owner"
export type ReviewStatus = "pending" | "published" | "rejected"

export interface Review {
  id: string
  targetType: ReviewTarget
  targetId: string
  authorUserId: string
  authorName: string
  rating: number
  title: string
  body: string
  status: ReviewStatus
  moderatedBy?: string | null
  moderatedAt?: string | null
  createdAt: string
}

function toReview(row: typeof tables.reviews.$inferSelect): Review {
  return {
    id: row.id,
    targetType: row.targetType as ReviewTarget,
    targetId: row.targetId,
    authorUserId: row.authorUserId,
    authorName: row.authorName,
    rating: row.rating,
    title: row.title,
    body: row.body,
    status: row.status as ReviewStatus,
    moderatedBy: row.moderatedBy,
    moderatedAt: row.moderatedAt,
    createdAt: row.createdAt,
  }
}

export async function listReviews(
  filters: { targetType?: ReviewTarget; targetId?: string; authorUserId?: string; status?: ReviewStatus } = {},
): Promise<Review[]> {
  const conditions = []
  if (filters.targetType) conditions.push(eq(tables.reviews.targetType, filters.targetType))
  if (filters.targetId) conditions.push(eq(tables.reviews.targetId, filters.targetId))
  if (filters.authorUserId) conditions.push(eq(tables.reviews.authorUserId, filters.authorUserId))
  if (filters.status) conditions.push(eq(tables.reviews.status, filters.status))
  const rows = await db
    .select()
    .from(tables.reviews)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(tables.reviews.createdAt))
    .limit(200)
  return rows.map(toReview)
}

export async function createReview(
  input: { targetType: ReviewTarget; targetId: string; rating: number; title?: string; body: string },
  actor: UserRecord,
): Promise<Review> {
  const rating = Math.round(input.rating)
  if (rating < 1 || rating > 5) throw new Error("Rating must be between 1 and 5.")
  const body = input.body.trim()
  if (body.length < 10 || body.length > 2000) throw new Error("Review must be between 10 and 2000 characters.")
  const existing = await db
    .select({ id: tables.reviews.id })
    .from(tables.reviews)
    .where(and(eq(tables.reviews.authorUserId, actor.id), eq(tables.reviews.targetType, input.targetType), eq(tables.reviews.targetId, input.targetId)))
    .limit(1)
  if (existing.length) throw new Error("You have already reviewed this listing or agent.")
  const [row] = await db
    .insert(tables.reviews)
    .values({
      id: nextId("rev"),
      targetType: input.targetType,
      targetId: input.targetId,
      authorUserId: actor.id,
      authorName: actor.name,
      rating,
      title: input.title?.trim().slice(0, 120) ?? "",
      body,
      status: "pending",
      moderatedBy: null,
      moderatedAt: null,
      createdAt: nowIso(),
    })
    .returning()
  await createAudit(actor, "review.submitted", `${input.targetType}:${input.targetId}`, { reviewId: row.id, rating })
  return toReview(row)
}

export async function moderateReview(
  id: string,
  decision: "published" | "rejected",
  moderator: UserRecord,
): Promise<Review | undefined> {
  const [row] = await db
    .update(tables.reviews)
    .set({ status: decision, moderatedBy: moderator.name, moderatedAt: nowIso() })
    .where(eq(tables.reviews.id, id))
    .returning()
  if (!row) return undefined
  await notify(row.authorUserId, decision === "published" ? "Review published" : "Review not published", decision === "published" ? "Your review is now live on EthioEstate." : "Your review did not meet our moderation guidelines.", "review")
  await createAudit(moderator, `review.${decision}`, `${row.targetType}:${row.targetId}`, { reviewId: id })
  return toReview(row)
}

export interface ReviewSummary {
  targetType: string
  targetId: string
  average: number
  count: number
}

export async function getReviewSummary(targetType: ReviewTarget, targetId: string): Promise<ReviewSummary> {
  const [row] = await db
    .select({ average: sql<number>`coalesce(avg(${tables.reviews.rating}), 0)::float`, count: sql<number>`count(*)::int` })
    .from(tables.reviews)
    .where(and(eq(tables.reviews.targetType, targetType), eq(tables.reviews.targetId, targetId), eq(tables.reviews.status, "published")))
  return {
    targetType,
    targetId,
    average: Math.round((row?.average ?? 0) * 10) / 10,
    count: row?.count ?? 0,
  }
}
