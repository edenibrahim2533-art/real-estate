import { NextResponse } from "next/server"
import { apiError, requireApiUser } from "@/lib/api-helpers"
import { createReview, getReviewSummary, listReviews, type ReviewTarget } from "@/lib/reviews-store"
import { userFromRequest } from "@/lib/data-store"

const TARGETS: ReviewTarget[] = ["agent", "agency", "property", "owner"]

export async function GET(request: Request) {
  const url = new URL(request.url)
  const targetType = url.searchParams.get("targetType") as ReviewTarget | null
  const targetId = url.searchParams.get("targetId") ?? undefined
  const mine = url.searchParams.get("mine") === "1"
  const status = url.searchParams.get("status")

  if (mine || status) {
    const user = await userFromRequest(request)
    if (!user) return apiError("Unauthorized", 401)
    if (status && status !== "pending" && user.role !== "admin") return apiError("Forbidden", 403)
    const reviews = await listReviews({
      authorUserId: mine ? user.id : undefined,
      status: status === "pending" && user.role === "admin" ? "pending" : undefined,
    })
    return NextResponse.json({ reviews })
  }

  if (targetType && targetId) {
    const reviews = await listReviews({ targetType, targetId, status: "published" })
    const summary = await getReviewSummary(targetType, targetId)
    return NextResponse.json({ reviews, summary })
  }
  const reviews = await listReviews({ status: "published" })
  return NextResponse.json({ reviews })
}

export async function POST(request: Request) {
  const auth = await requireApiUser(request)
  if (auth.response) return auth.response
  const body = await request.json().catch(() => null)
  if (!body || typeof body !== "object") return apiError("Invalid request body.")
  const targetType = body.targetType as ReviewTarget
  const targetId = typeof body.targetId === "string" ? body.targetId.trim() : ""
  const rating = Number(body.rating)
  const bodyText = typeof body.body === "string" ? body.body : ""
  if (!TARGETS.includes(targetType)) return apiError("Choose what you are reviewing.")
  if (!targetId) return apiError("Choose the listing or agent to review.")
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return apiError("Choose a rating from 1 to 5 stars.")
  try {
    const review = await createReview(
      { targetType, targetId, rating, title: typeof body.title === "string" ? body.title : "", body: bodyText },
      auth.user,
    )
    return NextResponse.json({ review }, { status: 201 })
  } catch (error) {
    return apiError(error instanceof Error ? error.message : "Unable to submit the review.", 409)
  }
}
