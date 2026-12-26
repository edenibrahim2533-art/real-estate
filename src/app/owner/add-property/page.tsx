import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { ListingCreateClient } from "@/components/dashboard/listing-create-client"

export const metadata: Metadata = {
  title: "Add Property | EthioEstate Owner Portal",
  description: "Create a new property listing with photos, media and location details. New listings enter moderation before going live.",
}

export default function AddPropertyPage() {
  return (
    <PortalShell portal="owner">
      <PageHeader
        description="Create a listing in your portfolio. New and edited listings are reviewed by a moderator before they go live."
        portal="owner"
        title="Add Property"
      />
      <ListingCreateClient />
    </PortalShell>
  )
}
