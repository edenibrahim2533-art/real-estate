import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { PortalShell } from "@/components/ee/portal-shell"
import { ContractFlow } from "@/components/ee/contract-flow"
import { contractPortalFor } from "@/components/ee/contract-list"
import { requireUser } from "@/lib/auth"
import { canViewContract, getContract, toContractView } from "@/lib/contract-store"

export const dynamic = "force-dynamic"

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const contract = await getContract(id)
  return {
    title: contract ? `${contract.title} — Electronic Contract | EthioEstate` : "Electronic Contract | EthioEstate",
    description: "Review, e-sign and pay a property contract in a secure, tracked transaction.",
  }
}

export default async function ContractPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const user = await requireUser(`/contracts/${id}`)
  const contract = await getContract(id)
  if (!contract || !canViewContract(user, contract)) notFound()

  return (
    <PortalShell portal={contractPortalFor(user.role)}>
      <ContractFlow initial={toContractView(contract)} />
    </PortalShell>
  )
}
