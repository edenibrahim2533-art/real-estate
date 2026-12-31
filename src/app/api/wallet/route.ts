import { NextResponse } from "next/server"
import { apiError, requireApiUser } from "@/lib/api-helpers"
import { getWallet, listWalletTransactions, requestWalletPayout } from "@/lib/finance-store"

export async function GET(request: Request) {
  const auth = await requireApiUser(request)
  if (auth.response) return auth.response
  const [wallet, transactions] = await Promise.all([getWallet(auth.user.id), listWalletTransactions(auth.user.id)])
  return NextResponse.json({ wallet, transactions })
}

export async function POST(request: Request) {
  const auth = await requireApiUser(request)
  if (auth.response) return auth.response
  const body = await request.json().catch(() => null)
  const amount = Number(body?.amountEtb)
  if (!Number.isFinite(amount) || amount <= 0) return apiError("Enter a valid payout amount.")
  try {
    // Reserves the amount as pending. No external money moves until an admin marks it paid.
    const transaction = await requestWalletPayout(auth.user.id, amount, `payout:${Date.now()}`)
    const wallet = await getWallet(auth.user.id)
    return NextResponse.json({ transaction, wallet }, { status: 201 })
  } catch (error) {
    return apiError(error instanceof Error ? error.message : "Unable to request the payout.")
  }
}
