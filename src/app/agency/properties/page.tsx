import type { Metadata } from "next"
import Link from "next/link"
import { Building2, Eye, MessageSquare, Plus } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Metric, Panel, Pill } from "@/components/ee/ui"
import { etb } from "@/lib/ee-data"
import { agentListings } from "@/lib/agent-data"

export const metadata: Metadata = {
  title: "Agency Listings | EthioEstate Agency Workspace",
  description: "All properties represented by your agency, with owner, agent and performance.",
}

const owners = ["Abebe Kebede", "Sunrise Real Estate", "Meron Tadesse", "Sheba Holdings", "Yohannes Bekele"]
const agents = ["Mekdes Tesfaye", "Bereket Tadesse", "Meri Solomon", "Hanna Mengesha", "Samuel Tadesse"]

export default function AgencyPropertiesPage() {
  return (
    <PortalShell portal="agency">
      <PageHeader
        actions={
          <Link className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-[13px] font-bold text-cream" href="/agency/boosts">
            <Plus className="h-4 w-4" /> Boost a listing
          </Link>
        }
        description="Listings your agency markets. Each row shows the responsible agent and owner so accountability is clear."
        portal="agency"
        title="My Listings"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={<Building2 className="h-5 w-5" />} label="Agency listings" value={agentListings.length} />
        <Metric label="Published" tone="green" value={agentListings.filter((l) => l.status === "Published").length} />
        <Metric icon={<Eye className="h-5 w-5" />} label="Total views" tone="gold" value={agentListings.reduce((sum, l) => sum + l.views, 0).toLocaleString("en-US")} />
        <Metric icon={<MessageSquare className="h-5 w-5" />} label="Inquiries" tone="green" value={agentListings.reduce((sum, l) => sum + l.inquiries, 0)} />
      </div>

      <Panel className="mt-5" bodyClassName="p-0" title={`Listings (${agentListings.length})`}>
        <ul className="divide-y divide-line">
          {agentListings.map((listing, index) => (
            <li className="flex flex-wrap items-center gap-4 p-4" key={listing.slug}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt={listing.title} className="h-16 w-20 rounded-xl object-cover" src={listing.image} />
              <div className="min-w-[200px] flex-1">
                <p className="text-[13px] font-bold">{listing.title}</p>
                <p className="text-[11.5px] text-muted">{listing.location}</p>
                <p className="text-[11.5px] text-muted">Owner: {owners[index]} · Agent: {agents[index]}</p>
              </div>
              <span className="text-[12.5px] font-bold">{etb(listing.price)}</span>
              <div className="text-[11px] text-muted">
                <p>{listing.views.toLocaleString("en-US")} views</p>
                <p>{listing.inquiries} inquiries</p>
              </div>
              <Pill tone={listing.status === "Published" ? "green" : "gold"}>{listing.status}</Pill>
              <div className="flex gap-2">
                <Link className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-[12px] font-semibold hover:border-primary/40" href={`/properties/${listing.slug}`}>
                  View
                </Link>
                <Link className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-[12px] font-semibold hover:border-primary/40" href="/agency/boosts">
                  Boost
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </Panel>
    </PortalShell>
  )
}
