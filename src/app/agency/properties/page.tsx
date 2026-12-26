import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { MyListingsPanel } from "@/components/live/portal-panels"

export const metadata: Metadata = {
  title: "Agency Listings | EthioEstate Agency Workspace",
  description: "Listings linked to your agency account with moderation status and availability checks.",
}

export default function AgencyPropertiesPage() {
  return (
    <PortalShell portal="agency">
      <PageHeader
        description="Listings linked to your agency account, read live from the property API."
        portal="agency"
        title="Agency Listings"
      />
      <MyListingsPanel mode="agent" />
    </PortalShell>
  )
}
