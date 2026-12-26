import { NextResponse } from "next/server"
import {
  createAudit,
  createKycSubmission,
  findPendingKycForUser,
  findUserById,
  listKycSubmissions,
  updateUser,
  userFromRequest,
  type KycSubmission,
} from "@/lib/data-store"

const ID_TYPES: KycSubmission["idType"][] = ["national_id", "passport", "resident_id"]

export async function GET(request: Request) {
  const user = await userFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const result = user.role === "admin" ? await listKycSubmissions() : await listKycSubmissions({ userId: user.id })
  return NextResponse.json({ submissions: result })
}

export async function POST(request: Request) {
  const user = await userFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json().catch(() => null)
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }

  const idType = ID_TYPES.includes(body.idType) ? (body.idType as KycSubmission["idType"]) : null
  const idNumber = typeof body.idNumber === "string" ? body.idNumber.trim() : ""
  const documentUrl = typeof body.documentUrl === "string" ? body.documentUrl.trim() : ""

  if (!idType) {
    return NextResponse.json({ error: "Choose an ID type." }, { status: 400 })
  }
  if (idNumber.length < 4 || idNumber.length > 40) {
    return NextResponse.json({ error: "Enter a valid ID number." }, { status: 400 })
  }
  if (documentUrl.length > 500 || !(documentUrl.startsWith("/") || /^https?:\/\//i.test(documentUrl))) {
    return NextResponse.json({ error: "Provide a valid document link." }, { status: 400 })
  }

  const current = (await findUserById(user.id)) ?? user
  if (current.kycStatus === "verified") {
    return NextResponse.json({ error: "Your identity is already verified." }, { status: 409 })
  }
  if (await findPendingKycForUser(user.id)) {
    return NextResponse.json(
      { error: "You already have a KYC submission awaiting review." },
      { status: 409 },
    )
  }

  const submission = await createKycSubmission({ user: current, idType, idNumber, documentUrl })
  await updateUser(current.id, { kycStatus: "pending" })
  await createAudit(current, "kyc.submitted", `KYC submitted by ${current.name}`, { submissionId: submission.id })

  return NextResponse.json({ submission }, { status: 201 })
}
