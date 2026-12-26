import { NextResponse } from "next/server"
import { apiError, requireApiUser } from "@/lib/api-helpers"
import { getCreditBalance, grantCredits, LEAD_CREDIT_PACKS, listCreditLedger } from "@/lib/monetisation-store"

export async function GET(request: Request) {
  const auth = await requireApiUser(request)
  if (auth.response) return auth.response
  const url = new URL(request.url)
  if (url.searchParams.get("all") === "1" && auth.user.role === "admin") {
    const ledger = await listCreditLedger(undefined, 200)
    const balances = new Map<string, number>()
    for (const entry of ledger) balances.set(entry.userId, (balances.get(entry.userId) ?? 0) + entry.delta)
    return NextResponse.json({
      packs: LEAD_CREDIT_PACKS,
      balances: [...balances.entries()].map(([userId, balance]) => ({ userId, balance })),
      ledger,
    })
  }
  const [balance, ledger] = await Promise.all([getCreditBalance(auth.user.id), listCreditLedger(auth.user.id, 50)])
  return NextResponse.json({ packs: LEAD_CREDIT_PACKS, balance, ledger })
}

export async function POST(request: Request) {
  const auth = await requireApiUser(request)
  if (auth.response) return auth.response
  const body = await request.json().catch(() => null)
  if (!body || typeof body !== "object") return apiError("Invalid request body.")

  if (auth.user.role === "admin" && typeof body.userId === "string") {
    const delta = Number(body.delta)
    if (!Number.isInteger(delta) || delta === 0) return apiError("Enter a non-zero whole number of credits.")
    try {
      const balance = await grantCredits(body.userId, delta, typeof body.reason === "string" ? body.reason : "Admin adjustment", undefined, auth.user)
      return NextResponse.json({ balance })
    } catch (error) {
      return apiError(error instanceof Error ? error.message : "Unable to adjust credits.")
    }
  }

  const pack = LEAD_CREDIT_PACKS.find((item) => item.id === body.packId)
  if (!pack) return apiError("Choose a valid credit pack.")
  const balance = await grantCredits(auth.user.id, pack.credits, `Purchased ${pack.credits} lead credits`, pack.id, auth.user)
  return NextResponse.json({ balance, pack }, { status: 201 })
}
