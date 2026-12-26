import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { PeoplePanel } from "@/components/live/account-panels"

export const metadata: Metadata = {
  title: "Customers | EthioEstate Administration",
  description: "Registered buyer accounts with verification and security status.",
}

export default function AdminCustomersPage() {
  return (
    <PortalShell portal="admin">
      <PageHeader description="Buyer accounts, KYC status and security posture." portal="admin" title="Customers" />
      <PeoplePanel role="buyer" />
    </PortalShell>
  )
}
