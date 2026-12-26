import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { OffersPanel } from "@/components/live/portal-panels"

export const metadata: Metadata = {
  title: "Offers & Negotiation | EthioEstate Owner Portal",
  description: "Accept, decline or counter buyer offers on your listings and track every negotiation.",
}

export default function OwnerOffersPage() {
  return (
    <PortalShell portal="owner">
      <PageHeader
        description="Every offer on your listings. Accept, decline or send a counter offer — the buyer is notified at each step."
        portal="owner"
        title="Offers & Negotiation"
      />
      <OffersPanel mode="owner" />
    </PortalShell>
  )
}
