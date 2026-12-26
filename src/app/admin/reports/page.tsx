import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { PerformancePanel, ReportsPanel } from "@/components/live/ops-panels"

export const metadata: Metadata = { title: "Reports | EthioEstate Admin", description: "Platform analytics, agent league table and CSV exports." }

export default function AdminReportsPage() {
  return (
    <PortalShell portal="admin">
      <PageHeader description="Platform-wide CRM analytics, agent performance league and CSV exports." portal="admin" title="Reports & Analytics" />
      <div className="space-y-4">
        <ReportsPanel />
        <PerformancePanel all />
      </div>
    </PortalShell>
  )
}
