import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { InboxPanel } from "@/components/live/content-panels"

export const metadata: Metadata = { title: "Messages | EthioEstate Owner Portal", description: "Masked conversations with buyers, tenants and agents." }

export default function OwnerMessagesPage() {
  return (
    <PortalShell portal="owner">
      <PageHeader description="Masked chats with buyers, tenants and agents. Contact details stay private." portal="owner" title="Messages" />
      <InboxPanel />
    </PortalShell>
  )
}
