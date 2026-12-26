import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { WorkspaceOverviewPanel } from "@/components/live/account-panels"

export const metadata: Metadata = {
  title: "Agent Dashboard | EthioEstate Agent Workspace",
  description: "Live overview of your listings, leads, offers, viewings, applications and earnings.",
}

export default function AgentDashboardPage() {
  return (
    <PortalShell portal="agent">
      <PageHeader
        description="Your pipeline at a glance — listings, representation requests, leads, offers, viewings and wallet, read live from the API."
        portal="agent"
        title="Agent Dashboard"
      />
      <WorkspaceOverviewPanel kind="agent" />
    </PortalShell>
  )
}
