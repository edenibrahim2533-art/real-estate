import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { CollaborationsPanel } from "@/components/live/portal-panels"

export const metadata: Metadata = {
  title: "Collaborations | EthioEstate Agent Workspace",
  description: "Partner with other agents on listings and agree how the commission is split.",
}

export default function AgentCollaborationsPage() {
  return (
    <PortalShell portal="agent">
      <PageHeader
        description="Send co-agent invitations with an agreed split and respond to invitations from other agents."
        portal="agent"
        title="Collaborations"
      />
      <CollaborationsPanel />
    </PortalShell>
  )
}
