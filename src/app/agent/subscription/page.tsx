import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { SubscriptionsPanel } from "@/components/live/finance-panels"

export const metadata: Metadata = {
  title: "Subscription | EthioEstate Agent Workspace",
  description: "Choose a plan, see listings and lead allowances and manage renewals.",
}

export default function AgentSubscriptionPage() {
  return (
    <PortalShell portal="agent">
      <PageHeader description="Plans, renewal dates and plan allowances — switch or cancel at any time." portal="agent" title="Subscription" />
      <SubscriptionsPanel />
    </PortalShell>
  )
}
