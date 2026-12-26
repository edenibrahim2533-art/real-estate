import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { LeaseListPanel } from "@/components/live/rental-panels"

export const metadata: Metadata = {
  title: "Leases & Rentals | EthioEstate Owner Portal",
  description: "Manage active leases, rent payment schedules and renewals for your rental properties.",
}

export default function OwnerLeasesPage() {
  return (
    <PortalShell portal="owner">
      <PageHeader description="Live leases on your rental properties with rent schedules, receipts and renewal controls." portal="owner" title="Leases & Rentals" />
      <LeaseListPanel mode="owner" />
    </PortalShell>
  )
}
