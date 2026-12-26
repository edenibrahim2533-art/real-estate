import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { AppointmentsPanel } from "@/components/live/portal-panels"

export const metadata: Metadata = {
  title: "Viewings | EthioEstate Agent Workspace",
  description: "Confirm, complete or cancel viewing requests for the listings you manage.",
}

export default function AgentViewingsPage() {
  return (
    <PortalShell portal="agent">
      <PageHeader
        description="In-person and virtual viewings requested on listings you manage — confirm them to notify the buyer."
        portal="agent"
        title="Viewings"
      />
      <AppointmentsPanel mode="agent" />
    </PortalShell>
  )
}
