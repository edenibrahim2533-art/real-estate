import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { InboxPanel } from "@/components/live/content-panels"

export const metadata: Metadata = {
  title: "Messages | EthioEstate Tenant Portal",
  description: "Message your landlord and agent with masked contact details.",
}

export default function TenantMessagesPage() {
  return (
    <PortalShell portal="tenant">
      <PageHeader description="Masked in-app chat with your landlord and agent — phone numbers stay private." portal="tenant" title="Messages" />
      <InboxPanel />
    </PortalShell>
  )
}
