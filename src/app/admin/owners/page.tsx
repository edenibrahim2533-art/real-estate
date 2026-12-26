import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { PeoplePanel } from "@/components/live/account-panels"

export const metadata: Metadata = {
  title: "Owners | EthioEstate Administration",
  description: "Registered property owners with verification and security status.",
}

export default function AdminOwnersPage() {
  return (
    <PortalShell portal="admin">
      <PageHeader description="Property owner accounts, KYC status and security posture." portal="admin" title="Owners" />
      <PeoplePanel role="owner" />
    </PortalShell>
  )
}
