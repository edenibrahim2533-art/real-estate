import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { AvailabilityPanel } from "@/components/live/ops-panels"

export const metadata: Metadata = {
  title: "Agent Availability | EthioEstate Agent Workspace",
  description: "Set your field status, service areas and GPS check-ins so dispatch can find you.",
}

export default function AgentAvailabilityPage() {
  return (
    <PortalShell portal="agent">
      <PageHeader
        description="Toggle your availability, list your service areas and record GPS check-ins. Dispatch ranks available agents by proximity, area coverage and track record."
        portal="agent"
        title="Agent Availability"
      />
      <AvailabilityPanel />
    </PortalShell>
  )
}
