import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { SecurityPanel } from "@/components/live/account-panels"

export const metadata: Metadata = {
  title: "Security & Audit | EthioEstate Administration",
  description: "Two-factor authentication and the tamper-evident audit chain.",
}

export default function AdminSecurityPage() {
  return (
    <PortalShell portal="admin">
      <PageHeader
        description="Protect your administrator account and verify the hash-chained audit trail of every mutation."
        portal="admin"
        title="Security & Audit"
      />
      <SecurityPanel showAudit />
    </PortalShell>
  )
}
