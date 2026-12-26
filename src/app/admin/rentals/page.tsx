import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { LeaseListPanel } from "@/components/live/rental-panels"

export const metadata: Metadata = { title: "Rentals | EthioEstate Admin", description: "All leases, rent schedules, renewals and notices across the platform." }

export default function AdminRentalsPage() {
  return (
    <PortalShell portal="admin">
      <PageHeader description="Every lease on the platform with its rent schedule, renewals and end-of-term controls." portal="admin" title="Rental Management" />
      <LeaseListPanel mode="admin" />
    </PortalShell>
  )
}
