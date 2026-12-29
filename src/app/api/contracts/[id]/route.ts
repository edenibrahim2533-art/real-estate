import { NextResponse } from "next/server"
import { userFromRequest } from "@/lib/data-store"
import { rateLimit } from "@/lib/rate-limit"
import {
  canViewContract,
  getContract,
  markReviewed,
  payContract,
  requestSignatureOtp,
  signContract,
  toContractView,
} from "@/lib/contract-store"

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const user = await userFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const contract = await getContract(id)
  if (!contract || !canViewContract(user, contract)) {
    return NextResponse.json({ error: "Contract not found." }, { status: 404 })
  }

  return NextResponse.json({ contract: toContractView(contract) })
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const user = await userFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json().catch(() => null)
  if (!body || typeof body.action !== "string") {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 })
  }

  switch (body.action) {
    case "review": {
      const result = await markReviewed(id, user)
      return result.ok
        ? NextResponse.json({ contract: toContractView(result.contract) })
        : NextResponse.json({ error: result.error }, { status: result.status })
    }
    case "otp": {
      const limit = rateLimit(`contract-otp:${user.id}`, 5, 10 * 60 * 1000)
      if (!limit.ok) {
        return NextResponse.json(
          { error: "Too many code requests. Try again later." },
          { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
        )
      }
      const lang = request.headers.get("cookie")?.includes("ee_lang=am") ? "am" : "en"
      const result = await requestSignatureOtp(id, user, lang)
      return result.ok
        ? NextResponse.json(result)
        : NextResponse.json({ error: result.error }, { status: result.status ?? 400 })
    }
    case "sign": {
      const result = await signContract(id, user, {
        method: body.method === "otp" ? "otp" : "drawn",
        signerName: typeof body.signerName === "string" ? body.signerName : "",
        consent: body.consent === true,
        image: typeof body.image === "string" ? body.image : undefined,
        code: typeof body.code === "string" ? body.code : undefined,
      })
      return result.ok
        ? NextResponse.json({ contract: toContractView(result.contract) })
        : NextResponse.json({ error: result.error }, { status: result.status })
    }
    case "pay": {
      const result = await payContract(id, user, { method: typeof body.method === "string" ? body.method : undefined })
      return result.ok
        ? NextResponse.json({ contract: toContractView(result.contract) })
        : NextResponse.json({ error: result.error }, { status: result.status })
    }
    default:
      return NextResponse.json({ error: "Unsupported action." }, { status: 400 })
  }
}
