import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { CreditsPanel } from "@/components/live/finance-panels"

export const metadata: Metadata = { title: "Lead Credits | EthioEstate Agency Workspace", description: "Buy lead credit packs and review usage." }

export default function AgencyCreditsPage() {
  return (
    <PortalShell portal="agency">
      <PageHeader description="Lead credit balance, packs and a full ledger of credit movements." portal="agency" title="Lead Credits" />
      <CreditsPanel />
    </PortalShell>
  )
}
