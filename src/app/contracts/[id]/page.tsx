import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { PortalShell } from "@/components/ee/portal-shell"
import { ContractFlow } from "@/components/ee/contract-flow"
import { getContract, toContractView } from "@/lib/contract-store"

export const dynamic = "force-dynamic"

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const contract = getContract(id)
  return {
    title: contract ? `${contract.title} — Electronic Contract | EthioEstate` : "Electronic Contract | EthioEstate",
    description: "Review, e-sign and pay a property contract in a secure, tracked transaction.",
  }
}

export default async function ContractPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const contract = getContract(id)
  if (!contract) notFound()

  return (
    <PortalShell active="Contracts" portal="customer">
      <ContractFlow initial={toContractView(contract)} />
    </PortalShell>
  )
}
