import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { LeaseListPanel } from "@/components/live/rental-panels"

export const metadata: Metadata = {
  title: "Leases | EthioEstate Agent Workspace",
  description: "Manage the leases on your managed rentals — renew, track rent and end tenancies.",
}

export default function AgentLeasesPage() {
  return (
    <PortalShell portal="agent">
      <PageHeader description="Live leases you manage, with rent schedules, renewals and notices." portal="agent" title="Leases" />
      <LeaseListPanel mode="agent" />
    </PortalShell>
  )
}
