import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { ContractList, contractPortalFor } from "@/components/ee/contract-list"
import { requireUser } from "@/lib/auth"
import { listContractsFor, toContractView } from "@/lib/contract-store"

export const metadata: Metadata = {
  title: "My Contracts | EthioEstate",
  description: "Track sale and lease contracts, electronic signatures and completion payments in one place.",
}

export const dynamic = "force-dynamic"

export default async function ContractsPage() {
  const user = await requireUser("/contracts")
  const contracts = (await listContractsFor(user)).map(toContractView)
  const isBuyer = contracts.some((contract) => contract.buyerId === user.id)

  return (
    <PortalShell portal={contractPortalFor(user.role)}>
      <header>
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-golddeep">Transactions</p>
        <h1 className="mt-1 font-display text-2xl font-extrabold text-foreground sm:text-[28px]">Contracts</h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted">
          Review each agreement, sign it electronically with a drawn signature or one-time code, and settle the remaining amount.
        </p>
      </header>

      <ContractList
        contracts={contracts}
        showBuyer={!isBuyer}
        viewerId={user.id}
        empty={
          <p className="text-sm leading-6 text-muted">
            No contracts yet. Convert an active reservation from your reservations page to draft a sale agreement here.
          </p>
        }
      />
    </PortalShell>
  )
}
