import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { NotificationsPanel } from "@/components/live/account-panels"

export const metadata: Metadata = {
  title: "Notifications | EthioEstate Administration",
  description: "Platform notifications for your administrator account.",
}

export default function AdminNotificationsPage() {
  return (
    <PortalShell portal="admin">
      <PageHeader
        description="Notifications delivered to your administrator account, read live from the notifications API."
        portal="admin"
        title="Notifications"
      />
      <NotificationsPanel />
    </PortalShell>
  )
}
