import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { PaymentsPanel } from "@/components/live/rental-panels"

export const metadata: Metadata = {
  title: "Rent Payments | EthioEstate Tenant Portal",
  description: "See upcoming rent instalments, pay the next one and download receipts.",
}

export default function TenantPaymentsPage() {
  return (
    <PortalShell portal="tenant">
      <PageHeader
        description="Every instalment on your lease, generated from the agreement and updated as you pay."
        portal="tenant"
        title="Rent Payments"
      />
      <PaymentsPanel />
    </PortalShell>
  )
}
