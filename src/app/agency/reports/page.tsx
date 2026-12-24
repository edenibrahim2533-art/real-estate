import type { Metadata } from "next"
import Link from "next/link"
import { Download, Eye, MessageSquare, TrendingUp } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { LeadsChart } from "@/components/ee/charts"
import { IconBox, Metric, Panel } from "@/components/ee/ui"
import { IMG, etb, leadConversionSeries } from "@/lib/ee-data"

export const metadata: Metadata = {
  title: "Reports & Analytics | EthioEstate Agency Workspace",
  description: "Agency performance: leads, inquiries, listing views, conversions and top properties.",
}

const topProperties = [
  { title: "3 Bedroom Apartment – Bole", price: etb(18_500_000), views: 2840, inquiries: 42, image: IMG.apartment },
  { title: "Luxury Villa – Gelan", price: etb(45_000_000), views: 1960, inquiries: 28, image: IMG.villa },
  { title: "Office Space – Kazanchis", price: etb(28_000_000), views: 1420, inquiries: 19, image: IMG.office },
]

export default function AgencyReportsPage() {
  return (
    <PortalShell portal="agency">
      <PageHeader
        actions={
          <button className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-[13px] font-bold text-cream" type="button">
            <Download className="h-4 w-4" /> Export report
          </button>
        }
        description="How clients find your listings, how quickly the team converts them and which properties carry the pipeline."
        portal="agency"
        title="Reports & Analytics"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Leads", "342", "+24%"],
          ["Inquiries", "114", "+37%"],
          ["Listing Views", "18,460", "+62%"],
          ["Conversions", "21", "+40%"],
        ].map(([label, value, change]) => (
          <Metric hint={`↗ ${change}`} icon={<TrendingUp className="h-5 w-5" />} key={label} label={label} value={value} />
        ))}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Panel
          action={<span className="rounded-lg border border-line px-2.5 py-1 text-[11px] font-semibold">Last 30 days</span>}
          icon={<TrendingUp className="h-4 w-4 text-primary" />}
          title="Leads & Conversions"
        >
          <LeadsChart data={leadConversionSeries} />
          <p className="mt-1 flex items-center justify-end gap-4 text-[10.5px] text-muted">
            <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-3 bg-primary" /> Leads</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-3 bg-gold" /> Conversions</span>
          </p>
        </Panel>

        <Panel title="Top Performing Properties">
          <ul className="space-y-3">
            {topProperties.map((property) => (
              <li className="flex items-center gap-3" key={property.title}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img alt="" className="h-12 w-16 rounded-lg object-cover" src={property.image} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12px] font-bold">{property.title}</p>
                  <p className="text-[11.5px] font-semibold text-primary">{property.price}</p>
                </div>
                <div className="text-right text-[10.5px] text-muted">
                  <p className="inline-flex items-center gap-1"><Eye className="h-3 w-3" /> {property.views.toLocaleString("en-US")}</p>
                  <p className="inline-flex items-center gap-1"><MessageSquare className="h-3 w-3" /> {property.inquiries}</p>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        {[
          { label: "Agent performance", desc: "Leads and closings per agent.", href: "/agency/agents" },
          { label: "Boost ROI", desc: "Views and inquiries per boost package.", href: "/agency/boosts" },
          { label: "Client feedback", desc: "Ratings and recent reviews.", href: "/agency/reviews" },
        ].map((item) => (
          <Link
            className="rounded-2xl border border-line bg-card p-4 shadow-card transition hover:-translate-y-0.5 hover:border-primary/40"
            href={item.href}
            key={item.label}
          >
            <IconBox><TrendingUp className="h-5 w-5" /></IconBox>
            <p className="mt-3 font-display text-[14px] font-bold">{item.label}</p>
            <p className="mt-1 text-[12px] text-muted">{item.desc}</p>
            <p className="mt-3 text-[12px] font-semibold text-primary">Open related page →</p>
          </Link>
        ))}
      </div>
    </PortalShell>
  )
}
