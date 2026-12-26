import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { MyListingsPanel } from "@/components/live/portal-panels"

export const metadata: Metadata = {
  title: "My Properties | EthioEstate Agent Workspace",
  description: "Listings you own or manage, with moderation status and availability checks.",
}

export default function AgentPropertiesPage() {
  return (
    <PortalShell portal="agent">
      <PageHeader
        description="Listings linked to your agent account, read live from the property API. Confirm availability every 14 days."
        portal="agent"
        title="My Properties"
      />
      <MyListingsPanel mode="agent" />
    </PortalShell>
  )
}
