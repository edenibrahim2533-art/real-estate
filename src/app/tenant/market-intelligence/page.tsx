import type { Metadata } from "next"
import Link from "next/link"
import { ArrowDownRight, Smartphone, TrendingUp } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Card, Metric, Panel, Pill, Progress } from "@/components/ee/ui"
import { etb } from "@/lib/ee-data"
import { tenantMarket, tenantLease } from "@/lib/tenant-data"

export const metadata: Metadata = {
  title: "Market Intelligence | EthioEstate Tenant Portal",
  description: "Rent trends, area averages and comparable listings near your home.",
}

export default function TenantMarketIntelligencePage() {
  const max = Math.max(...tenantMarket.trend.map((point) => point.value))
  const belowMarket = Math.round(((tenantMarket.averageRent - tenantLease.monthlyRent) / tenantMarket.averageRent) * 100)

  return (
    <PortalShell portal="tenant">
      <PageHeader
        actions={
          <Link className="inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-card px-4 text-[13px] font-semibold" href="/mobile/tenant">
            <Smartphone className="h-4 w-4" /> Mobile rental tools
          </Link>
        }
        description={`How your rent compares with the rest of ${tenantMarket.area}, and what similar homes are asking today.`}
        portal="tenant"
        title="Market Intelligence"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={<TrendingUp className="h-5 w-5" />} label="Area average (2BR)" tone="gold" value={etb(tenantMarket.averageRent)} />
        <Metric icon={<ArrowDownRight className="h-5 w-5" />} label="Your rent" tone="green" value={etb(tenantLease.monthlyRent)} />
        <Metric label="Below market by" tone="green" value={`${belowMarket}%`} />
        <Metric label="12-month area rent change" value="+11.8%" />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Panel icon={<TrendingUp className="h-4 w-4 text-primary" />} title="Rent Trend · Bole (2-bedroom)">
          <ul className="space-y-3">
            {tenantMarket.trend.map((point) => (
              <li className="flex items-center gap-3 text-[12px]" key={point.month}>
                <span className="w-9 text-muted">{point.month}</span>
                <Progress className="h-2.5 flex-1" tone="#14523c" value={(point.value / max) * 100} />
                <span className="w-24 text-right font-semibold">{etb(point.value)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[11.5px] leading-5 text-muted">
            Based on verified asking rents for comparable 2-bedroom apartments listed in Bole over the last six months.
          </p>
        </Panel>

        <Panel bodyClassName="p-0" title="Comparable Listings Nearby">
          <ul className="divide-y divide-line">
            {tenantMarket.comparables.map((home) => (
              <li className="flex items-center gap-3 p-4" key={home.title}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img alt="" className="h-14 w-20 rounded-xl object-cover" src={home.image} />
                <div className="min-w-0 flex-1">
                  <p className="text-[12.5px] font-bold">{home.title}</p>
                  <p className="text-[11.5px] text-muted">{home.area} m² · {home.distance} away</p>
                  <p className="text-[12px] font-bold text-primary">{etb(home.rent)} / month</p>
                </div>
                <Pill tone="gold">Listing</Pill>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Card className="mt-5 flex flex-wrap items-center gap-4 p-4">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brandsoft text-primary">
          <Smartphone className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-[15px] font-bold">Take the tenant tools on the go</p>
          <p className="text-[12.5px] text-muted">The mobile tenant experience bundles rent reminders, maintenance tracking and market alerts.</p>
        </div>
        <Link className="inline-flex h-10 items-center rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream" href="/mobile/tenant">
          Open mobile experience
        </Link>
      </Card>
    </PortalShell>
  )
}
