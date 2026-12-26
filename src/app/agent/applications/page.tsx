import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { ApplicationsPanel } from "@/components/live/portal-panels"

export const metadata: Metadata = {
  title: "Applications | EthioEstate Agent Workspace",
  description: "Request to represent listings and projects, and track owner decisions.",
}

export default function AgentApplicationsPage() {
  return (
    <PortalShell portal="agent">
      <PageHeader
        description="Agents only represent listings with the owner's explicit consent. Send a request and track the decision here."
        portal="agent"
        title="Representation Applications"
      />
      <ApplicationsPanel mode="agent" />
    </PortalShell>
  )
}
