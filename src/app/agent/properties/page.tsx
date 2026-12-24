import type { Metadata } from "next"
import Link from "next/link"
import { Building2, Eye, MessageSquare, Plus } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Metric, Panel, Pill } from "@/components/ee/ui"
import { etb } from "@/lib/ee-data"
import { agentListings } from "@/lib/agent-data"

export const metadata: Metadata = {
  title: "My Listings | EthioEstate Agent Workspace",
  description: "Performance and status for every property listing you represent as an agent.",
}

export default function AgentPropertiesPage() {
  const published = agentListings.filter((listing) => listing.status === "Published")

  return (
    <PortalShell portal="agent">
      <PageHeader
        actions={
          <Link className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-[13px] font-bold text-cream" href="/owner/add-property">
            <Plus className="h-4 w-4" /> New listing
          </Link>
        }
        description="The properties you represent, with live views and inquiries so you know where to focus your marketing."
        portal="agent"
        title="My Listings"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={<Building2 className="h-5 w-5" />} label="Listings" value={agentListings.length} />
        <Metric label="Published" tone="green" value={published.length} />
        <Metric icon={<Eye className="h-5 w-5" />} label="Views (30 days)" tone="gold" value={agentListings.reduce((sum, l) => sum + l.views, 0).toLocaleString("en-US")} />
        <Metric icon={<MessageSquare className="h-5 w-5" />} label="Inquiries" tone="green" value={agentListings.reduce((sum, l) => sum + l.inquiries, 0)} />
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        {agentListings.map((listing) => (
          <Panel bodyClassName="p-0" className="overflow-hidden" key={listing.slug}>
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt={listing.title} className="h-44 w-full object-cover" src={listing.image} />
              <span className="absolute left-3 top-3">
                <Pill tone={listing.status === "Published" ? "green" : "gold"}>{listing.status}</Pill>
              </span>
              <span className="absolute right-3 top-3 rounded-full bg-deep/85 px-2.5 py-1 text-[11px] font-bold text-cream">
                {listing.purpose === "rent" ? "For rent" : "For sale"}
              </span>
            </div>
            <div className="p-4">
              <p className="font-display text-[15px] font-extrabold">{listing.title}</p>
              <p className="text-[11.5px] text-muted">{listing.location}</p>
              <p className="mt-2 font-display text-[17px] font-extrabold text-primary">
                {etb(listing.price)}
                {listing.purpose === "rent" && <span className="text-[11px] font-medium text-muted"> /month</span>}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-muted">
                <span>{listing.beds} beds</span>
                <span>{listing.baths} baths</span>
                <span>{listing.area} m²</span>
                <span className="inline-flex items-center gap-1"><Eye className="h-3.5 w-3.5" /> {listing.views.toLocaleString("en-US")}</span>
                <span className="inline-flex items-center gap-1"><MessageSquare className="h-3.5 w-3.5" /> {listing.inquiries}</span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  className="inline-flex h-10 items-center rounded-xl bg-primary px-4 text-[12px] font-bold text-cream"
                  href={`/properties/${listing.slug}`}
                >
                  View listing
                </Link>
                <Link
                  className="inline-flex h-10 items-center rounded-xl border border-line px-4 text-[12px] font-semibold"
                  href="/agent/subscription"
                >
                  Boost
                </Link>
              </div>
            </div>
          </Panel>
        ))}
      </div>
    </PortalShell>
  )
}
