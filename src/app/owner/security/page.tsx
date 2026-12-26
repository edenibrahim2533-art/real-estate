import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { SecurityPanel } from "@/components/live/account-panels"

export const metadata: Metadata = {
  title: "Security & Backup | EthioEstate Owner Portal",
  description: "Two-factor authentication, password reset and session security for your owner account.",
}

export default function OwnerSecurityPage() {
  return (
    <PortalShell portal="owner">
      <PageHeader
        description="Protect your portfolio with two-factor authentication. Passwords are hashed and sessions are cookie-based."
        portal="owner"
        title="Security"
      />
      <SecurityPanel />
    </PortalShell>
  )
}
