import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { PeoplePanel } from "@/components/live/account-panels"

export const metadata: Metadata = {
  title: "Developers | EthioEstate Administration",
  description: "Registered developers and their verification status.",
}

export default function AdminDevelopersPage() {
  return (
    <PortalShell portal="admin">
      <PageHeader description="Developer accounts that publish off-plan projects." portal="admin" title="Developers" />
      <PeoplePanel role="developer" />
    </PortalShell>
  )
}
