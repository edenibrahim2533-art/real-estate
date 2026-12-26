import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { ReviewsPanel } from "@/components/live/content-panels"

export const metadata: Metadata = { title: "Review Moderation | EthioEstate Admin", description: "Moderate pending reviews before they appear publicly." }

export default function AdminReviewsPage() {
  return (
    <PortalShell portal="admin">
      <PageHeader description="Pending reviews from buyers, owners and tenants — publish quality feedback or reject abuse." portal="admin" title="Review Moderation" />
      <ReviewsPanel mode="admin" />
    </PortalShell>
  )
}
