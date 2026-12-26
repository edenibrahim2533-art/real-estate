import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { PeoplePanel } from "@/components/live/account-panels"

export const metadata: Metadata = {
  title: "Agents | EthioEstate Administration",
  description: "Registered agents with agency, verification and security status.",
}

export default function AdminAgentsPage() {
  return (
    <PortalShell portal="admin">
      <PageHeader description="Registered agent accounts, agencies, KYC and two-factor status." portal="admin" title="Agents" />
      <PeoplePanel role="agent" />
    </PortalShell>
  )
}
