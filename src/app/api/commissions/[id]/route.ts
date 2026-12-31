import { NextResponse } from "next/server"
import { apiError, requireApiUser } from "@/lib/api-helpers"
import { reverseCommissionSplit, settleCommissionSplit } from "@/lib/finance-store"

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiUser(request, ["admin"])
  if (auth.response) return auth.response
  const { id } = await params
  const body = await request.json().catch(() => null)
  if (body?.action !== "settle" && body?.action !== "reverse") return apiError("Unknown commission action.")
  try {
    if (body.action === "reverse") {
      const reason = typeof body.reason === "string" ? body.reason.slice(0, 200) : "cancelled or refunded"
      const split = await reverseCommissionSplit(id, auth.user, reason)
      if (!split) return apiError("Commission split not found.", 404)
      return NextResponse.json({ split })
    }
    const split = await settleCommissionSplit(id, auth.user)
    if (!split) return apiError("This split is already settled or does not exist.", 409)
    return NextResponse.json({ split })
  } catch (error) {
    return apiError(error instanceof Error ? error.message : "Unable to update the commission split.", 409)
  }
}
