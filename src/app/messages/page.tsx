import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { InboxPanel } from "@/components/live/content-panels"
import { requireUser } from "@/lib/auth"

export const metadata: Metadata = {
  title: "Messages | EthioEstate",
  description: "Masked in-app conversations with agents, owners and tenants.",
}

export default async function MessagesPage() {
  await requireUser("/messages")
  return (
    <PortalShell portal="customer">
      <PageHeader description="Masked in-app chat — phone numbers and emails stay hidden until both sides choose to share them." portal="customer" title="Messages" />
      <InboxPanel />
    </PortalShell>
  )
}
