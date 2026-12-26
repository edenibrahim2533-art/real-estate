import { NextResponse } from "next/server"
import { getKycSubmission, reviewKycSubmission, userFromRequest } from "@/lib/data-store"

const REVIEW_DECISIONS = ["verified", "rejected"] as const

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const user = await userFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  if (user.role !== "admin") {
    return NextResponse.json(
      { error: "Only moderators can review KYC submissions." },
      { status: 403 },
    )
  }

  const submission = await getKycSubmission(id)
  if (!submission) {
    return NextResponse.json({ error: "KYC submission not found" }, { status: 404 })
  }
  if (submission.status !== "pending") {
    return NextResponse.json({ error: "This KYC submission has already been reviewed." }, { status: 409 })
  }

  const body = await request.json().catch(() => null)
  const decision = REVIEW_DECISIONS.includes(body?.status)
    ? (body.status as (typeof REVIEW_DECISIONS)[number])
    : null
  if (!decision) {
    return NextResponse.json({ error: "Choose verify or reject." }, { status: 400 })
  }

  const notes = typeof body.notes === "string" && body.notes.trim() ? body.notes.trim().slice(0, 500) : undefined
  const updated = await reviewKycSubmission(id, decision, user, notes)

  return NextResponse.json({ submission: updated ?? submission })
}
