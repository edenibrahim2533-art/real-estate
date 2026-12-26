import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { MyListingsPanel } from "@/components/live/portal-panels"

export const metadata: Metadata = {
  title: "All Listings | EthioEstate Administration",
  description: "Moderate every listing: approve, reject, feature, verify and monitor availability freshness.",
}

export default function AdminListingsPage() {
  return (
    <PortalShell portal="admin">
      <PageHeader
        description="Every listing on the platform. Approving publishes it; featuring and Carta verification are moderator-only controls."
        portal="admin"
        title="All Listings"
      />
      <MyListingsPanel mode="admin" />
    </PortalShell>
  )
}
