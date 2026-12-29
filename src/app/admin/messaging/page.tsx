import type { Metadata } from "next"
import Link from "next/link"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { MessagingPanel } from "@/components/live/messaging-panel"

export const metadata: Metadata = {
  title: "Messaging Provider | EthioEstate Administration",
  description: "Sent.dm SMS provider configuration, templates, test sends and delivery log.",
}

export default function AdminMessagingPage() {
  return (
    <PortalShell portal="admin">
      <PageHeader
        description="SMS provider (Sent.dm): credentials status, message templates, test sends and delivery tracking."
        portal="admin"
        title="Messaging Provider"
      />
      <div className="mb-4">
        <Link className="text-[12.5px] font-semibold text-primary underline" href="/admin/settings">
          ← Back to system settings
        </Link>
      </div>
      <MessagingPanel />
    </PortalShell>
  )
}
