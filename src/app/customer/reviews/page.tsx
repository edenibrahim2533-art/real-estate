import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { ReviewsPanel } from "@/components/live/content-panels"

export const metadata: Metadata = { title: "Reviews | EthioEstate Customer Portal", description: "Review listings and follow the status of your reviews." }

export default function CustomerReviewsPage() {
  return (
    <PortalShell portal="customer">
      <PageHeader description="Submit reviews for listings you have visited and track moderation status." portal="customer" title="My Reviews" />
      <ReviewsPanel mode="customer" />
    </PortalShell>
  )
}
