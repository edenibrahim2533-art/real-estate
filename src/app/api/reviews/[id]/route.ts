import { NextResponse } from "next/server"
import { apiError, requireApiUser } from "@/lib/api-helpers"
import { moderateReview } from "@/lib/reviews-store"

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiUser(request, ["admin"])
  if (auth.response) return auth.response
  const { id } = await params
  const body = await request.json().catch(() => null)
  const decision = body?.decision
  if (decision !== "published" && decision !== "rejected") return apiError("Choose published or rejected.")
  const review = await moderateReview(id, decision, auth.user)
  if (!review) return apiError("Review not found.", 404)
  return NextResponse.json({ review })
}
