import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { LeaseListPanel } from "@/components/live/rental-panels"

export const metadata: Metadata = {
  title: "Rent Payments | EthioEstate Owner Portal",
  description: "Rent schedules, received payments and receipts for your leased properties.",
}

export default function OwnerPaymentsPage() {
  return (
    <PortalShell portal="owner">
      <PageHeader
        description="Rent schedules and payment receipts across your active leases, read live from the rental API."
        portal="owner"
        title="Rent Payments"
      />
      <LeaseListPanel mode="owner" />
    </PortalShell>
  )
}
