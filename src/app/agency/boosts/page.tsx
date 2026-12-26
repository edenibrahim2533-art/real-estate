import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { BoostsPanel } from "@/components/live/finance-panels"

export const metadata: Metadata = { title: "Featured Boosts | EthioEstate Agency Workspace", description: "Boost listings to featured placements and track expiry." }

export default function AgencyBoostsPage() {
  return (
    <PortalShell portal="agency">
      <PageHeader description="Boost your agency listings into featured search, homepage and map placements." portal="agency" title="Featured Boosts" />
      <BoostsPanel />
    </PortalShell>
  )
}
