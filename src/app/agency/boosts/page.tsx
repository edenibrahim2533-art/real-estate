import type { Metadata } from "next"
import Link from "next/link"
import { Clock, Eye, MessageSquare, Rocket } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Metric, Panel, Pill } from "@/components/ee/ui"
import { IMG, etb } from "@/lib/ee-data"

export const metadata: Metadata = {
  title: "Property Boosts | EthioEstate Agency Workspace",
  description: "Promote agency listings with featured placements, priority search and channel boosts.",
}

const boosts = [
  { name: "Featured", price: "ETB 2,500 / 7 days", detail: "Show on homepage" },
  { name: "Priority", price: "ETB 5,000 / 14 days", detail: "Top of search" },
  { name: "Super Boost", price: "ETB 10,000 / 30 days", detail: "All channels + banner" },
]

const activeBoosts = [
  { title: "3 Bedroom Apartment", location: "Bole, Addis Ababa", price: etb(18_500_000), views: 2840, inquiries: 42, daysLeft: 7, image: IMG.apartment },
  { title: "Luxury Villa", location: "Gelan, Addis Ababa", price: etb(45_000_000), views: 1960, inquiries: 28, daysLeft: 12, image: IMG.villa },
  { title: "Office Space", location: "Kazanchis, Addis Ababa", price: etb(28_000_000), views: 1420, inquiries: 19, daysLeft: 21, image: IMG.office },
]

export default function AgencyBoostsPage() {
  return (
    <PortalShell portal="agency">
      <PageHeader
        actions={
          <Link className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-[13px] font-bold text-cream" href="/agency/properties">
            <Rocket className="h-4 w-4" /> Choose a listing
          </Link>
        }
        description="Boosts increase visibility and inquiries on a single listing for a fixed period. Active boosts show a countdown so you can renew in time."
        portal="agency"
        title="Property Boosts"
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <Metric icon={<Rocket className="h-5 w-5" />} label="Active boosts" tone="green" value={activeBoosts.length} />
        <Metric icon={<Eye className="h-5 w-5" />} label="Boosted views" tone="gold" value="6,220" />
        <Metric icon={<MessageSquare className="h-5 w-5" />} label="Boosted inquiries" value="89" />
      </div>

      <Panel className="mt-5" title="Boost Packages">
        <ul className="grid gap-3 sm:grid-cols-3">
          {boosts.map((boost, index) => (
            <li
              className={`rounded-2xl border p-4 ${index === 0 ? "border-primary bg-brandsoft/60" : "border-line bg-card"}`}
              key={boost.name}
            >
              <p className="flex items-center justify-between text-[13px] font-bold">
                {boost.name}
                {index === 0 && <Pill tone="green">Most chosen</Pill>}
              </p>
              <p className="mt-1 text-[11.5px] text-muted">{boost.detail}</p>
              <p className="mt-2 text-[12.5px] font-bold text-primary">{boost.price}</p>
              <button className="mt-3 inline-flex h-9 w-full items-center justify-center rounded-xl border border-line bg-card text-[12px] font-semibold" type="button">
                Buy package
              </button>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel className="mt-5" bodyClassName="p-0" title={`Active & Scheduled Boosts (${activeBoosts.length})`}>
        <ul className="divide-y divide-line">
          {activeBoosts.map((item) => (
            <li className="flex flex-wrap items-center gap-4 p-4" key={item.title}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt="" className="h-14 w-20 rounded-xl object-cover" src={item.image} />
              <div className="min-w-[200px] flex-1">
                <p className="text-[13px] font-bold">{item.title}</p>
                <p className="text-[11.5px] text-muted">{item.location}</p>
                <p className="text-[12px] font-bold text-primary">{item.price}</p>
                <p className="mt-0.5 flex flex-wrap items-center gap-3 text-[10.5px] text-muted">
                  <span className="inline-flex items-center gap-1"><Eye className="h-3 w-3" /> {item.views.toLocaleString("en-US")}</span>
                  <span className="inline-flex items-center gap-1"><MessageSquare className="h-3 w-3" /> {item.inquiries}</span>
                  <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {item.daysLeft} days left</span>
                </p>
              </div>
              <Pill tone="green">Boost active</Pill>
              <button className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-[12px] font-semibold hover:border-primary/40" type="button">
                Extend
              </button>
            </li>
          ))}
        </ul>
      </Panel>
    </PortalShell>
  )
}
