import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { SubscriptionsPanel } from "@/components/live/finance-panels"

export const metadata: Metadata = { title: "Subscriptions | EthioEstate Admin", description: "Agent and agency subscription plans and active subscribers." }

export default function AdminSubscriptionsPage() {
  return (
    <PortalShell portal="admin">
      <PageHeader description="Active plans, prices and renewal dates for every subscribed agent and agency." portal="admin" title="Subscriptions & Monetisation" />
      <SubscriptionsPanel admin />
    </PortalShell>
  )
}
