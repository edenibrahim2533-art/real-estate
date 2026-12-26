import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { PerformancePanel, ReportsPanel } from "@/components/live/ops-panels"

export const metadata: Metadata = {
  title: "Reports | EthioEstate Agent Workspace",
  description: "Agent performance score, pipeline analytics and CSV exports.",
}

export default function AgentReportsPage() {
  return (
    <PortalShell portal="agent">
      <PageHeader description="Live performance score, pipeline analytics and CSV exports for your own listings and leases." portal="agent" title="Reports & Performance" />
      <div className="space-y-4">
        <PerformancePanel />
        <ReportsPanel />
      </div>
    </PortalShell>
  )
}
