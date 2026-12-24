import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { InboxView } from "@/components/ee/inbox-view"

export const metadata: Metadata = {
  title: "Messages | EthioEstate Administration",
  description: "Monitor support conversations, agent-client threads and escalated inquiries.",
}

export default function AdminMessagesPage() {
  return (
    <PortalShell portal="admin">
      <PageHeader
        description="Support inbox for escalated inquiries, disputes and platform notices. Masked phone numbers remain hidden unless a thread is escalated."
        portal="admin"
        title="Messages"
      />
      <InboxView />
    </PortalShell>
  )
}
