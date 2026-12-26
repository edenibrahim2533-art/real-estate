import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { KycReviewPanel } from "@/components/live/account-panels"
import { ApplicationsPanel } from "@/components/live/portal-panels"

export const metadata: Metadata = {
  title: "Approvals | EthioEstate Administration",
  description: "Review KYC submissions and agent representation requests.",
}

export default function AdminApprovalsPage() {
  return (
    <PortalShell portal="admin">
      <PageHeader
        description="Identity verification and agent representation requests, reviewed on the live API."
        portal="admin"
        title="Approvals"
      />
      <div className="space-y-4">
        <KycReviewPanel />
        <ApplicationsPanel mode="admin" />
      </div>
    </PortalShell>
  )
}
