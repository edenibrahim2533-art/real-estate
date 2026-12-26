import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { CommissionsPanel } from "@/components/live/finance-panels"

export const metadata: Metadata = { title: "Commissions | EthioEstate Admin", description: "Commission splits, settlement ledger and payouts." }

export default function AdminCommissionsPage() {
  return (
    <PortalShell portal="admin">
      <PageHeader description="Settle pending commission splits — each party's wallet is credited once, with exact integer-birr rounding." portal="admin" title="Commission Settlement" />
      <CommissionsPanel canSettle />
    </PortalShell>
  )
}
