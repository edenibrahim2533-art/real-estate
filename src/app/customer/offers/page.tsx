import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { OffersPanel } from "@/components/live/portal-panels"

export const metadata: Metadata = {
  title: "Offers & Negotiation | EthioEstate Customer Portal",
  description: "Track your offers, answer counter offers and withdraw when plans change.",
}

export default function CustomerOffersPage() {
  return (
    <PortalShell portal="customer">
      <PageHeader
        description="Your offers and their negotiation status. When a seller counters, you can accept or decline it here."
        portal="customer"
        title="Offers & Negotiation"
      />
      <OffersPanel mode="customer" />
    </PortalShell>
  )
}
