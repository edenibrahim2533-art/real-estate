import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { InboxView } from "@/components/ee/inbox-view"

export const metadata: Metadata = {
  title: "Messages | EthioEstate Owner Portal",
  description: "Answer buyer and tenant inquiries, share documents and schedule viewings.",
}

export default function OwnerMessagesPage() {
  return (
    <PortalShell portal="owner">
      <PageHeader
        description="Every inquiry from your listings, grouped by conversation. Phone numbers stay masked until you choose to share them."
        portal="owner"
        title="Messages"
      />
      <InboxView />
    </PortalShell>
  )
}
