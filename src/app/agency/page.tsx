import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { WorkspaceOverviewPanel } from "@/components/live/account-panels"

export const metadata: Metadata = {
  title: "Agency Dashboard | EthioEstate Agency Workspace",
  description: "Live overview of agency listings, agents, leads, offers and earnings.",
}

export default function AgencyDashboardPage() {
  return (
    <PortalShell portal="agency">
      <PageHeader
        description="Agency performance at a glance — listings, representation requests, leads, offers, viewings and wallet, read live."
        portal="agency"
        title="Agency Dashboard"
      />
      <WorkspaceOverviewPanel kind="agency" />
    </PortalShell>
  )
}
