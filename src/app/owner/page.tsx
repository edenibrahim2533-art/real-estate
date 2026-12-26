import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { OwnerOverviewPanel } from "@/components/live/account-panels"

export const metadata: Metadata = {
  title: "Owner Dashboard | EthioEstate Owner Portal",
  description: "Live overview of your listings, inquiries, offers, viewings and availability checks.",
}

export default function OwnerDashboardPage() {
  return (
    <PortalShell portal="owner">
      <PageHeader
        description="Your portfolio at a glance, read live from the EthioEstate API: listings, inquiries, offers and viewings."
        portal="owner"
        title="Owner Dashboard"
      />
      <OwnerOverviewPanel />
    </PortalShell>
  )
}
