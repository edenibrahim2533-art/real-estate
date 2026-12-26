import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { OffersPanel } from "@/components/live/portal-panels"

export const metadata: Metadata = {
  title: "Offers | EthioEstate Administration",
  description: "Every offer on the platform with negotiation status.",
}

export default function AdminOffersPage() {
  return (
    <PortalShell portal="admin">
      <PageHeader description="All buyer offers with their negotiation status and history." portal="admin" title="Offers" />
      <OffersPanel mode="admin" />
    </PortalShell>
  )
}
