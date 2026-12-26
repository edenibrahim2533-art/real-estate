import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { AdminOverviewPanel } from "@/components/live/account-panels"

export const metadata: Metadata = {
  title: "Admin Overview | EthioEstate Administration",
  description: "Platform-wide overview: accounts, moderation queue, KYC, offers and audit chain status.",
}

export default function AdminDashboardPage() {
  return (
    <PortalShell portal="admin">
      <PageHeader
        description="Accounts, moderation, KYC and the tamper-evident audit chain — read live from the administration APIs."
        portal="admin"
        title="Admin Overview"
      />
      <AdminOverviewPanel />
    </PortalShell>
  )
}
