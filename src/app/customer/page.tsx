import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { CustomerOverviewPanel } from "@/components/live/account-panels"

export const metadata: Metadata = {
  title: "Customer Dashboard | EthioEstate Customer Portal",
  description: "Your saved homes, offers, viewings, notifications and wallet in one live dashboard.",
}

export default function CustomerDashboardPage() {
  return (
    <PortalShell portal="customer">
      <PageHeader
        description="Your search, offers and viewings at a glance — read live from your EthioEstate account."
        portal="customer"
        title="Customer Dashboard"
      />
      <CustomerOverviewPanel />
    </PortalShell>
  )
}
