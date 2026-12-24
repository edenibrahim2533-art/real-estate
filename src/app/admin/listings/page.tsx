import type { Metadata } from "next"
import Link from "next/link"
import { BadgeCheck, Building2, Eye, Plus } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Avatar, Metric, Panel, Pill } from "@/components/ee/ui"
import { adminListings } from "@/lib/admin-data"

export const metadata: Metadata = {
  title: "All Listings | EthioEstate Administration",
  description: "Search, moderate and manage every property listing on the EthioEstate marketplace.",
}

const statusTone = { Published: "green", Pending: "gold", Rejected: "red", Paused: "grey" } as const

export default function AdminListingsPage() {
  return (
    <PortalShell portal="admin">
      <PageHeader
        actions={
          <>
            <Link className="inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-card px-4 text-[13px] font-semibold" href="/admin/moderation">
              <BadgeCheck className="h-4 w-4" /> Moderation queue
            </Link>
            <button className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-[13px] font-bold text-cream" type="button">
              <Plus className="h-4 w-4" /> Export CSV
            </button>
          </>
        }
        description="Every listing on the marketplace with owner, verification and status. Use this directory for search and audits; day-to-day review happens in the moderation queue."
        portal="admin"
        title="All Listings"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={<Building2 className="h-5 w-5" />} label="Total listings" value="12,842" />
        <Metric label="Published" tone="green" value={adminListings.filter((l) => l.status === "Published").length + 12_800} />
        <Metric label="Pending review" tone="gold" value={adminListings.filter((l) => l.status === "Pending").length} />
        <Metric icon={<Eye className="h-5 w-5" />} label="Views (30 days)" tone="gold" value="486,210" />
      </div>

      <Panel className="mt-5" bodyClassName="p-0" title={`Listings (${adminListings.length})`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-[12px]">
            <thead className="border-b border-line bg-surface/60 text-[10.5px] uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">Property</th>
                <th className="px-2 py-3 font-semibold">Type</th>
                <th className="px-2 py-3 font-semibold">Location</th>
                <th className="px-2 py-3 font-semibold">Price</th>
                <th className="px-2 py-3 font-semibold">Owner / Agent</th>
                <th className="px-2 py-3 font-semibold">Views</th>
                <th className="px-2 py-3 font-semibold">Submitted</th>
                <th className="px-2 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {adminListings.map((row) => (
                <tr key={row.id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img alt="" className="h-11 w-14 rounded-lg object-cover" src={row.image} />
                      <div>
                        <p className="font-bold text-foreground">{row.title}</p>
                        <p className="text-[10.5px] text-muted">ID: {row.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-2 py-3"><Pill tone={row.purpose === "Sale" ? "green" : "gold"}>{row.purpose}</Pill></td>
                  <td className="px-2 py-3 text-muted">{row.location}</td>
                  <td className="px-2 py-3 font-bold whitespace-nowrap">{row.price}</td>
                  <td className="px-2 py-3">
                    <div className="flex items-center gap-2">
                      <Avatar alt={row.owner} size={26} src="/images/avatar-owner.png" ring={false} />
                      <div>
                        <p className="font-semibold">{row.owner}</p>
                        <p className="text-[10.5px] text-muted">{row.ownerKind}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-2 py-3 text-muted">{row.views.toLocaleString("en-US")}</td>
                  <td className="px-2 py-3 text-[11px] text-muted">{row.submitted}</td>
                  <td className="px-2 py-3"><Pill tone={statusTone[row.status as keyof typeof statusTone]}>{row.status}</Pill></td>
                  <td className="px-4 py-3">
                    <Link className="inline-flex h-8 items-center rounded-lg border border-line px-2.5 text-[11.5px] font-semibold hover:border-primary/40" href="/admin/moderation">
                      Review
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </PortalShell>
  )
}
