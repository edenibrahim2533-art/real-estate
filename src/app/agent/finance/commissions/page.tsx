import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { CommissionsPanel } from "@/components/live/finance-panels"

export const metadata: Metadata = {
  title: "Commissions | EthioEstate Agent Workspace",
  description: "Four-party commission splits with exact rounding and settlement status.",
}

export default function AgentCommissionsPage() {
  return (
    <PortalShell portal="agent">
      <PageHeader description="Your share of every closed deal, split across listing agent, selling agent, agency and platform with exact birr rounding." portal="agent" title="Commissions" />
      <CommissionsPanel />
    </PortalShell>
  )
}
