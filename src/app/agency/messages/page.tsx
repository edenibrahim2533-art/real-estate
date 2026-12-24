import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { InboxView } from "@/components/ee/inbox-view"

export const metadata: Metadata = {
  title: "Messages | EthioEstate Agency Workspace",
  description: "Agency client conversations, viewing requests and masked calls in one inbox.",
}

export default function AgencyMessagesPage() {
  return (
    <PortalShell portal="agency">
      <PageHeader
        description="Every conversation assigned across your team, with masked phone numbers until a client shares them."
        portal="agency"
        title="Messages"
      />
      <InboxView />
    </PortalShell>
  )
}
