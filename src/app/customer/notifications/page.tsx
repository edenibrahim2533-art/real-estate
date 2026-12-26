import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { NotificationsPanel } from "@/components/live/account-panels"

export const metadata: Metadata = {
  title: "Notifications | EthioEstate Customer Portal",
  description: "Offer responses, viewing updates, payment receipts and messages.",
}

export default function CustomerNotificationsPage() {
  return (
    <PortalShell portal="customer">
      <PageHeader
        description="Offer responses, viewing updates, payment receipts and messages — mark them read as you go."
        portal="customer"
        title="Notifications"
      />
      <NotificationsPanel />
    </PortalShell>
  )
}
