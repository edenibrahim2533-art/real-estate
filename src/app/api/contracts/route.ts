import { NextResponse } from "next/server"
import { userFromRequest } from "@/lib/data-store"
import { listContractsFor, toContractView } from "@/lib/contract-store"

export async function GET(request: Request) {
  const user = await userFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  return NextResponse.json({ contracts: listContractsFor(user).map(toContractView) })
}
