import { NextResponse } from "next/server"
import { userFromRequest } from "@/lib/data-store"
import { listContractsFor, toContractView } from "@/lib/contract-store"

export async function GET(request: Request) {
  const user = await userFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const contracts = await listContractsFor(user)
  return NextResponse.json({ contracts: contracts.map(toContractView) })
}
