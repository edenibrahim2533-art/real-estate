import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { InboxView } from "@/components/ee/inbox-view"

export const metadata: Metadata = {
  title: "Messages | EthioEstate Agent Workspace",
  description: "Reply to buyers and tenants, coordinate viewings and keep every conversation on record.",
}

export default function AgentMessagesPage() {
  return (
    <PortalShell portal="agent">
      <PageHeader
        description="Client conversations from your listings. Phone numbers stay masked until both sides agree to share them."
        portal="agent"
        title="Messages"
      />
      <InboxView />
    </PortalShell>
  )
}
