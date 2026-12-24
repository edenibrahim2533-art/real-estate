import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { InboxView } from "@/components/ee/inbox-view"

export const metadata: Metadata = {
  title: "Messages & Inquiries | EthioEstate Customer Portal",
  description: "Track your property inquiries, reply to agents and schedule viewings in one inbox.",
}

export default function MessagesPage() {
  return (
    <PortalShell active="Messages & Calls" portal="customer">
      <InboxView />
    </PortalShell>
  )
}
