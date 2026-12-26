import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { MyListingsPanel } from "@/components/live/portal-panels"

export const metadata: Metadata = {
  title: "Moderation Queue | EthioEstate Administration",
  description: "Review listings submitted for moderation before they go live.",
}

export default function AdminModerationPage() {
  return (
    <PortalShell portal="admin">
      <PageHeader
        description="Listings waiting for review. Verify details, then approve to publish or reject with a reason."
        portal="admin"
        title="Moderation Queue"
      />
      <MyListingsPanel initialStatus="pending_review" mode="admin" />
    </PortalShell>
  )
}
