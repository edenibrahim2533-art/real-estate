import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { InboxView } from "@/components/ee/inbox-view"

export const metadata: Metadata = {
  title: "Messages | EthioEstate Tenant Portal",
  description: "Message your landlord and property manager about your lease, rent or repairs.",
}

export default function TenantMessagesPage() {
  return (
    <PortalShell portal="tenant">
      <PageHeader
        description="Conversations with your landlord and the property manager. Ato Daniel Bekele usually replies within a few hours."
        portal="tenant"
        title="Messages & Landlord"
      />
      <InboxView />
    </PortalShell>
  )
}
