import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { ReviewsPanel } from "@/components/live/content-panels"

export const metadata: Metadata = { title: "Reviews | EthioEstate Agency Workspace", description: "Moderated public reviews from buyers, owners and tenants." }

export default function AgencyReviewsPage() {
  return (
    <PortalShell portal="agency">
      <PageHeader description="Published reviews across the marketplace — ratings are only shown after moderation." portal="agency" title="Reviews & Ratings" />
      <ReviewsPanel mode="agency" />
    </PortalShell>
  )
}
