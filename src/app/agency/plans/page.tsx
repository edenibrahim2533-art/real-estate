import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { SubscriptionsPanel } from "@/components/live/finance-panels"

export const metadata: Metadata = { title: "Agency Plans | EthioEstate Agency Workspace", description: "Compare plans and manage your agency subscription." }

export default function AgencyPlansPage() {
  return (
    <PortalShell portal="agency">
      <PageHeader description="Live plan catalogue and your current subscription, with listings and lead allowances." portal="agency" title="Plans & Subscription" />
      <SubscriptionsPanel />
    </PortalShell>
  )
}
