import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { DispatchPanel } from "@/components/live/ops-panels"

export const metadata: Metadata = {
  title: "Dispatch & Availability | EthioEstate Agent Workspace",
  description: "Rank nearby available agents for a viewing with timed fallback escalation.",
}

export default function AgentDispatchPage() {
  return (
    <PortalShell portal="agent">
      <PageHeader
        description="Pick a listing to get a ranked dispatch list: service-area match, distance, GPS check-in freshness and performance score."
        portal="agent"
        title="Dispatch"
      />
      <DispatchPanel />
    </PortalShell>
  )
}
