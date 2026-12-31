import { NextResponse } from "next/server"
import { apiError, requireApiUser } from "@/lib/api-helpers"
import { settleWalletPayout } from "@/lib/finance-store"

/**
 * Admin confirmation of a wallet payout request. "paid" records that the external transfer was
 * sent and deducts the reserved balance; "rejected" returns the reserved amount to the wallet.
 */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiUser(request, ["admin"])
  if (auth.response) return auth.response
  const { id } = await params
  const body = await request.json().catch(() => null)
  if (body?.action !== "paid" && body?.action !== "rejected") return apiError("Choose paid or rejected.")
  const externalReference =
    typeof body.externalReference === "string" ? body.externalReference.trim().slice(0, 120) : undefined
  if (body.action === "paid" && !externalReference) {
    return apiError("Enter the external transfer reference before marking the payout paid.")
  }
  try {
    const transaction = await settleWalletPayout(id, body.action, auth.user, externalReference)
    return NextResponse.json({ transaction })
  } catch (error) {
    return apiError(error instanceof Error ? error.message : "Unable to update the payout request.", 409)
  }
}
