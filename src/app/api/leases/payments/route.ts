import { NextResponse } from "next/server"
import { requireApiUser } from "@/lib/api-helpers"
import { listTenantPayments } from "@/lib/rental-store"

export async function GET(request: Request) {
  const auth = await requireApiUser(request)
  if (auth.response) return auth.response
  const payments = await listTenantPayments(auth.user.id)
  return NextResponse.json({ payments })
}
