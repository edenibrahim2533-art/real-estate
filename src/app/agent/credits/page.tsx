import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { CreditsPanel } from "@/components/live/finance-panels"

export const metadata: Metadata = {
  title: "Lead Credits | EthioEstate Agent Workspace",
  description: "Buy lead credit packs and review your credit ledger.",
}

export default function AgentCreditsPage() {
  return (
    <PortalShell portal="agent">
      <PageHeader description="Lead credits unlock verified buyer leads. Buy packs and track every credit movement." portal="agent" title="Lead Credits" />
      <CreditsPanel />
    </PortalShell>
  )
}
