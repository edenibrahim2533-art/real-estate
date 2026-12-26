import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { TenantOverviewPanel } from "@/components/live/account-panels"
import { LeaseListPanel } from "@/components/live/rental-panels"

export const metadata: Metadata = {
  title: "Lease Dashboard | EthioEstate Tenant Portal",
  description: "Your lease, rent schedule, payments and notifications in one place.",
}

export default function TenantDashboardPage() {
  return (
    <PortalShell portal="tenant">
      <PageHeader
        description="Your tenancy at a glance — wallet, rent due and active leases, read live from the rental API."
        portal="tenant"
        title="Lease Dashboard"
      />
      <div className="space-y-4">
        <TenantOverviewPanel />
        <LeaseListPanel mode="tenant" />
      </div>
    </PortalShell>
  )
}
