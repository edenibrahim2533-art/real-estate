import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { InboxPanel } from "@/components/live/content-panels"

export const metadata: Metadata = { title: "Messages | EthioEstate Agency Workspace", description: "Masked conversations with clients." }

export default function AgencyMessagesPage() {
  return (
    <PortalShell portal="agency">
      <PageHeader description="Masked client conversations. Contact details remain private until both sides choose to share them." portal="agency" title="Messages" />
      <InboxPanel />
    </PortalShell>
  )
}
