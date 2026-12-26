import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { MarketPanel } from "@/components/live/ops-panels"

export const metadata: Metadata = { title: "Intelligence | EthioEstate Owner Portal", description: "Price-per-m² valuation, rental yields and market positioning from live listings." }

export default function OwnerIntelligencePage() {
  return (
    <PortalShell portal="owner">
      <PageHeader description="Live valuation analytics: price per square metre, median comparables and rental yield by sub-city." portal="owner" title="Market Intelligence" />
      <MarketPanel />
    </PortalShell>
  )
}
