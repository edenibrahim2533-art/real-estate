import { NextResponse } from "next/server"
import { apiError, requireApiUser } from "@/lib/api-helpers"
import { settleCommissionSplit } from "@/lib/finance-store"

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiUser(request, ["admin"])
  if (auth.response) return auth.response
  const { id } = await params
  const body = await request.json().catch(() => null)
  if (body?.action !== "settle") return apiError("Unknown commission action.")
  const split = await settleCommissionSplit(id, auth.user)
  if (!split) return apiError("This split is already settled or does not exist.", 409)
  return NextResponse.json({ split })
}
