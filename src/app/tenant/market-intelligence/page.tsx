import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { MarketPanel } from "@/components/live/ops-panels"

export const metadata: Metadata = {
  title: "Market Intelligence | EthioEstate Tenant Portal",
  description: "Price-per-m², average rents and rental yields calculated from live listings.",
}

export default function TenantMarketIntelligencePage() {
  return (
    <PortalShell portal="tenant">
      <PageHeader
        description="Live market analytics computed from published listings: price per square metre, average rent and gross yield by sub-city."
        portal="tenant"
        title="Market Intelligence"
      />
      <MarketPanel />
    </PortalShell>
  )
}
