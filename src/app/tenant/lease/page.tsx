import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { LeaseListPanel } from "@/components/live/rental-panels"

export const metadata: Metadata = {
  title: "My Lease | EthioEstate Tenant Portal",
  description: "View your rental agreement, rent schedule, deposit and renewal options.",
}

export default function TenantLeasePage() {
  return (
    <PortalShell portal="tenant">
      <PageHeader
        description="Your live lease record: term, rent schedule, deposit, receipts and renewal tools."
        portal="tenant"
        title="My Lease"
      />
      <LeaseListPanel mode="tenant" />
    </PortalShell>
  )
}
