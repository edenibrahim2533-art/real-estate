import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { InquiriesPanel } from "@/components/live/portal-panels"

export const metadata: Metadata = {
  title: "My Inquiries | EthioEstate Customer Portal",
  description: "Every inquiry you have sent to listing owners and agents, with its status.",
}

export default function CustomerLeadsPage() {
  return (
    <PortalShell portal="customer">
      <PageHeader
        description="Messages you have sent to owners and agents, and how they have responded."
        portal="customer"
        title="My Inquiries"
      />
      <InquiriesPanel mode="customer" />
    </PortalShell>
  )
}
