import type { Metadata } from "next"
import Link from "next/link"
import { FileSignature, ShieldCheck } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { ContractList } from "@/components/ee/contract-list"
import { Card, Metric } from "@/components/ee/ui"
import { requireUser } from "@/lib/auth"
import { listContractsFor, toContractView } from "@/lib/contract-store"

export const metadata: Metadata = {
  title: "My Contracts | EthioEstate Customer Portal",
  description: "Review sale and lease agreements, sign electronically and settle completion payments.",
}

export const dynamic = "force-dynamic"

export default async function CustomerContractsPage() {
  const user = await requireUser("/customer/contracts")
  const contracts = (await listContractsFor(user)).map(toContractView)
  const active = contracts.filter((contract) => contract.status !== "completed")
  const awaitingAction = contracts.filter(
    (contract) => contract.buyerId === user.id && contract.status !== "completed",
  )

  return (
    <PortalShell portal="customer">
      <PageHeader
        description="Sale and lease agreements linked to your reservations. Each contract walks through review, e-signature, payment and completion."
        portal="customer"
        title="Contracts & E-Signatures"
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <Metric icon={<FileSignature className="h-5 w-5" />} label="Active contracts" tone="gold" value={active.length} />
        <Metric label="Completed" tone="green" value={contracts.length - active.length} />
        <Metric label="Awaiting your action" value={awaitingAction.length} />
      </div>

      <ContractList
        contracts={contracts}
        showBuyer={awaitingAction.length === 0 && contracts.length > 0}
        viewerId={user.id}
        empty={
          <div className="space-y-3">
            <p className="text-sm leading-6 text-muted">
              No contracts yet. Reserve a property or unit, then choose <span className="font-semibold text-foreground">Convert</span>{" "}
              on the reservation to draft a sale agreement.
            </p>
            <Link
              className="inline-flex h-10 items-center rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream hover:bg-deep"
              href="/customer/reservations"
            >
              Go to reservations
            </Link>
          </div>
        }
      />

      <Card className="mt-5 flex flex-wrap items-center gap-3 p-4 text-[12px] leading-5 text-foreground/80">
        <ShieldCheck className="h-5 w-5 shrink-0 text-primary" />
        <p className="min-w-0 flex-1">
          Contracts are e-signed with a drawn signature or a one-time code. Signed agreements and their documents are stored on the
          contract page.
        </p>
        <Link className="inline-flex h-10 items-center rounded-xl border border-line px-4 font-semibold" href="/contracts">
          Open contracts workspace
        </Link>
      </Card>
    </PortalShell>
  )
}
