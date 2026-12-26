import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { ReportsPanel } from "@/components/live/ops-panels"

export const metadata: Metadata = { title: "Reports | EthioEstate Agency Workspace", description: "Agency listings, leads pipeline and CSV exports." }

export default function AgencyReportsPage() {
  return (
    <PortalShell portal="agency">
      <PageHeader description="Agency-wide listing, lead and lease analytics with CSV exports." portal="agency" title="Reports" />
      <ReportsPanel />
    </PortalShell>
  )
}
