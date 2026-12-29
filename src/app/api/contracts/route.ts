import { NextResponse } from "next/server"
import { apiError, requireApiUser } from "@/lib/api-helpers"
import { userFromRequest } from "@/lib/data-store"
import {
  createAgencyMandate,
  createLeaseContract,
  createOfferAgreement,
  listContractsFor,
  toContractView,
  type ContractResult,
} from "@/lib/contract-store"

export async function GET(request: Request) {
  const user = await userFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const contracts = await listContractsFor(user)
  return NextResponse.json({ contracts: contracts.map(toContractView) })
}

export async function POST(request: Request) {
  const auth = await requireApiUser(request, ["owner", "agent", "developer", "admin", "buyer"])
  if (auth.response) return auth.response

  const body = await request.json().catch(() => null)
  if (!body || typeof body.kind !== "string") {
    return apiError("Choose a contract type: agency mandate, lease agreement or offer agreement.")
  }

  let result: ContractResult
  if (body.kind === "mandate") {
    result = await createAgencyMandate(auth.user, {
      propertyId: typeof body.propertyId === "string" ? body.propertyId : undefined,
      agentUserId: typeof body.agentUserId === "string" ? body.agentUserId : undefined,
      commissionPct: Number(body.commissionPct),
      durationMonths: Number(body.durationMonths),
    })
  } else if (body.kind === "lease") {
    result = await createLeaseContract(auth.user, {
      leaseId: typeof body.leaseId === "string" ? body.leaseId : undefined,
    })
  } else if (body.kind === "offer") {
    result = await createOfferAgreement(auth.user, typeof body.offerId === "string" ? body.offerId : "")
  } else {
    return apiError("Choose a contract type: agency mandate, lease agreement or offer agreement.")
  }

  if (!result.ok || !result.contract) {
    return apiError(result.error ?? "Unable to create the contract.", result.status ?? 400)
  }
  return NextResponse.json({ contract: toContractView(result.contract) }, { status: 201 })
}
