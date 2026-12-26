import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { InboxPanel } from "@/components/live/content-panels"

export const metadata: Metadata = { title: "Messages | EthioEstate Admin", description: "Masked conversations across the marketplace." }

export default function AdminMessagesPage() {
  return (
    <PortalShell portal="admin">
      <PageHeader description="Masked chat threads you take part in. Contact details stay hidden in the transcript." portal="admin" title="Messages" />
      <InboxPanel />
    </PortalShell>
  )
}
