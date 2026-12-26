import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { DispatchPanel } from "@/components/live/ops-panels"

export const metadata: Metadata = {
  title: "Agent Dispatch | EthioEstate Owner Portal",
  description: "Offer a listing to the best-ranked available agent, with timed fallback escalation to the next agent.",
}

export default function OwnerDispatchPage() {
  return (
    <PortalShell portal="owner">
      <PageHeader
        description="Start a timed dispatch for one of your listings. The top-ranked available agent is notified first; if they do not accept in time, the offer moves down the ranked list automatically."
        portal="owner"
        title="Agent Dispatch"
      />
      <DispatchPanel canRequest />
    </PortalShell>
  )
}
