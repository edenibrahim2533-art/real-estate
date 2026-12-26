import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { AgenciesPanel } from "@/components/live/account-panels"

export const metadata: Metadata = {
  title: "Agencies | EthioEstate Administration",
  description: "Agencies grouped from registered agent accounts.",
}

export default function AdminAgenciesPage() {
  return (
    <PortalShell portal="admin">
      <PageHeader
        description="Agencies derived from agent accounts, with headcount, verification and security coverage."
        portal="admin"
        title="Agencies"
      />
      <AgenciesPanel />
    </PortalShell>
  )
}
