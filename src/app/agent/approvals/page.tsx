import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { ApplicationsPanel } from "@/components/live/portal-panels"

export const metadata: Metadata = {
  title: "Approvals | EthioEstate Agent Workspace",
  description: "Approval status of your representation requests and pending owner decisions.",
}

export default function AgentApprovalsPage() {
  return (
    <PortalShell portal="agent">
      <PageHeader
        description="Every representation request you have sent and where it stands with the owner."
        portal="agent"
        title="Approval Status"
      />
      <ApplicationsPanel mode="agent" />
    </PortalShell>
  )
}
