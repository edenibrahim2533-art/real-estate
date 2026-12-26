import type { Metadata } from "next"
import { PageHeader } from "@/components/ee/page-header"
import { PortalShell } from "@/components/ee/portal-shell"
import { CotourPanel } from "@/components/live/cotour-panel"

export const metadata: Metadata = {
  title: "Live Video Co-Touring | EthioEstate Customer Portal",
  description: "Tour a property live with a verified agent over a masked video call, ask questions in real time and request a viewing.",
}

export default function CustomerCotourPage() {
  return (
    <PortalShell portal="customer">
      <PageHeader
        description="Join a live video walk-through with a verified agent when you cannot visit in person. Calls run directly between browsers, your contact details stay masked, and nothing is recorded."
        portal="customer"
        title="Live Video Co-Touring"
      />
      <CotourPanel audience="customer" />
    </PortalShell>
  )
}
