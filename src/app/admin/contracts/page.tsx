import type { Metadata } from "next"
import { FileSignature, ShieldCheck } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { ContractList } from "@/components/ee/contract-list"
import { Metric, Panel } from "@/components/ee/ui"
import { requireRole } from "@/lib/auth"
import { listContractsFor, toContractView } from "@/lib/contract-store"

export const metadata: Metadata = {
  title: "Contracts & E-Signatures | EthioEstate Administration",
  description: "Monitor sale and lease agreements, e-signatures and completion payments.",
}

export const dynamic = "force-dynamic"

export default async function AdminContractsPage() {
  const admin = await requireRole(["admin"], "/admin/contracts")
  const contracts = (await listContractsFor(admin)).map(toContractView)
  const completed = contracts.filter((contract) => contract.status === "completed")
  const awaitingSignature = contracts.filter((contract) => contract.status === "signature")
  const awaitingPayment = contracts.filter((contract) => contract.status === "payment")

  return (
    <PortalShell portal="admin">
      <PageHeader
        description="Every sale and lease agreement, with its e-signature and payment state. Completed contracts store the signed document and payment reference."
        portal="admin"
        title="Contracts & E-Signatures"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={<FileSignature className="h-5 w-5" />} label="Active contracts" value={contracts.length - completed.length} />
        <Metric label="Completed" tone="green" value={completed.length} />
        <Metric label="Awaiting signature" tone="gold" value={awaitingSignature.length} />
        <Metric label="Payment pending" tone="gold" value={awaitingPayment.length} />
      </div>

      <Panel className="mt-5" bodyClassName="p-0" title={`Contracts (${contracts.length})`}>
        <div className="p-4 pt-2">
          <ContractList contracts={contracts} showBuyer viewerId={admin.id} />
        </div>
        <div className="flex items-center gap-2 border-t border-line px-4 py-3 text-[11.5px] text-muted">
          <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
          Contracts record every review, signature and payment event in the audit trail.
        </div>
      </Panel>
    </PortalShell>
  )
}
