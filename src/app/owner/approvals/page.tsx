import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { ApplicationsPanel } from "@/components/live/portal-panels"

export const metadata: Metadata = {
  title: "Approvals | EthioEstate Owner Portal",
  description: "Review requests from agents who want to represent your listings or projects.",
}

export default function OwnerApprovalsPage() {
  return (
    <PortalShell portal="owner">
      <PageHeader
        description="Agent representation requires your explicit consent. Approving a request assigns the agent to that listing."
        portal="owner"
        title="Agent Approvals"
      />
      <ApplicationsPanel mode="owner" />
    </PortalShell>
  )
}
