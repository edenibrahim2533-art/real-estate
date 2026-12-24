import type { Metadata } from "next"
import Link from "next/link"
import { Building2, ChevronRight, Eye, MessageSquare, Plus, Search } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Metric, Panel, Pill, Progress } from "@/components/ee/ui"
import { ownerProperties, ownerPropertyTabs } from "@/lib/owner-data"

export const metadata: Metadata = {
  title: "Property Management | EthioEstate Owner Portal",
  description: "Manage every listing in your portfolio: status, freshness, approvals and performance.",
}

type SearchParams = Promise<Record<string, string | string[] | undefined>>

const statusTone = { Published: "green", "Pending Review": "gold", "Action Required": "red", Draft: "grey", Rejected: "red" } as const

export default async function OwnerPropertiesPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const status = typeof params.status === "string" ? params.status : ""
  const query = typeof params.q === "string" ? params.q.trim().toLowerCase() : ""

  const rows = ownerProperties.filter((property) => {
    if (status && property.status !== status) return false
    if (query && !`${property.title} ${property.location} ${property.id}`.toLowerCase().includes(query)) return false
    return true
  })

  return (
    <PortalShell portal="owner">
      <PageHeader
        description="Every listing in one dedicated workspace. Filter by moderation status, open a listing to manage it, or create a new one."
        actions={
          <Link
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-[13px] font-bold text-cream transition hover:bg-deep"
            href="/owner/add-property"
          >
            <Plus className="h-4 w-4" /> Add Property
          </Link>
        }
        portal="owner"
        tabs={ownerPropertyTabs.map((tab) => ({
          label: tab.label,
          count: tab.count,
          href: tab.status ? `/owner/properties?status=${encodeURIComponent(tab.status)}` : "/owner/properties",
          active: (tab.status ?? "") === status,
        }))}
        title="Property Management"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={<Building2 className="h-5 w-5" />} label="Total Listings" value={ownerProperties.length} />
        <Metric icon={<Eye className="h-5 w-5" />} label="Published" tone="green" value={ownerProperties.filter((p) => p.status === "Published").length} />
        <Metric icon={<MessageSquare className="h-5 w-5" />} label="Views (30 days)" tone="gold" value={ownerProperties.reduce((total, p) => total + p.views, 0).toLocaleString("en-US")} />
        <Metric icon={<MessageSquare className="h-5 w-5" />} label="Inquiries" tone="green" value={ownerProperties.reduce((total, p) => total + p.inquiries, 0)} />
      </div>

      <Panel className="mt-5" bodyClassName="p-0" title={`Listings (${rows.length})`}>
        <form action="/owner/properties" className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-3" role="search">
          {status && <input name="status" type="hidden" value={status} />}
          <label className="sr-only" htmlFor="owner-property-search">Search your listings</label>
          <div className="flex h-10 min-w-[220px] flex-1 items-center gap-2 rounded-lg border border-line bg-surface px-3 sm:max-w-sm">
            <Search aria-hidden="true" className="h-4 w-4 text-muted" />
            <input
              className="w-full bg-transparent text-[13px] outline-none placeholder:text-muted/80"
              defaultValue={query}
              id="owner-property-search"
              name="q"
              placeholder="Search title, ID or location"
            />
          </div>
          <button className="inline-flex h-10 items-center rounded-lg border border-line px-3.5 text-[12.5px] font-semibold" type="submit">
            Search
          </button>
        </form>

        {rows.length === 0 ? (
          <div className="p-8 text-center">
            <p className="font-display text-[15px] font-bold">No listings match this view</p>
            <p className="mt-1 text-[12.5px] text-muted">Try another status filter or clear the search.</p>
            <Link className="mt-3 inline-flex h-10 items-center rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream" href="/owner/properties">
              Reset filters
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {rows.map((row) => (
              <li className="grid gap-4 p-4 lg:grid-cols-[minmax(0,1.5fr)_auto_minmax(0,1fr)_auto] lg:items-center" key={row.id}>
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img alt={row.title} className="h-16 w-20 rounded-xl object-cover" src={row.image} />
                  <div className="min-w-0">
                    <p className="truncate text-[13.5px] font-bold text-foreground">{row.title}</p>
                    <p className="text-[11.5px] text-muted">{row.location} · {row.category}</p>
                    <p className="text-[11px] text-muted/80">ID: {row.id} · Agent: {row.agent}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 whitespace-nowrap">
                  <Pill tone={row.listingType === "Sale" ? "green" : "gold"}>{row.listingType}</Pill>
                  <span className="text-[13px] font-bold text-foreground">{row.price}</span>
                </div>
                <div>
                  <p className="text-[12px] font-semibold text-foreground/85">{row.freshness}</p>
                  <p className="text-[11.5px] text-muted">{row.next}</p>
                  <Progress className="mt-1.5" tone={row.tone === "red" ? "#c0392b" : row.tone === "gold" ? "#d6a441" : row.tone === "grey" ? "#9aa5a0" : "#1f7a4d"} value={row.progress} />
                </div>
                <div className="flex items-center justify-between gap-2 lg:justify-end">
                  <Pill tone={statusTone[row.status]}>{row.status}</Pill>
                  <Link
                    aria-label={`Manage ${row.title}`}
                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-line px-3 text-[12px] font-semibold text-foreground/80 hover:border-primary/40 hover:text-primary"
                    href={`/owner/properties/${row.id}`}
                  >
                    Details <ChevronRight className="h-4 w-4" />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </PortalShell>
  )
}
