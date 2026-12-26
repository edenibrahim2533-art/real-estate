import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { InboxPanel } from "@/components/live/content-panels"

export const metadata: Metadata = {
  title: "Messages | EthioEstate Agent Workspace",
  description: "Masked client conversations — reply without exposing your phone number.",
}

export default function AgentMessagesPage() {
  return (
    <PortalShell portal="agent">
      <PageHeader description="Masked in-app chat with buyers and owners. Contact details stay hidden until both sides agree." portal="agent" title="Messages" />
      <InboxPanel />
    </PortalShell>
  )
}
