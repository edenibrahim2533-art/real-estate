import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { OffersPanel } from "@/components/live/portal-panels"

export const metadata: Metadata = {
  title: "Offers | EthioEstate Agent Workspace",
  description: "Respond to buyer offers on the listings you manage.",
}

export default function AgentOffersPage() {
  return (
    <PortalShell portal="agent">
      <PageHeader
        description="Offers on listings you manage, with accept, decline and counter actions for the listing side."
        portal="agent"
        title="Offers"
      />
      <OffersPanel mode="agent" />
    </PortalShell>
  )
}
