import type { Metadata } from "next"
import Link from "next/link"
import { Building2, Crown, Star, Users } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Metric, Panel, Pill } from "@/components/ee/ui"
import { adminAgencies } from "@/lib/admin-data"

export const metadata: Metadata = {
  title: "Real Estate Agencies | EthioEstate Administration",
  description: "Manage agency accounts, subscription plans, verification and team sizes.",
}

export default function AdminAgenciesPage() {
  return (
    <PortalShell portal="admin">
      <PageHeader
        description="Agency accounts, their subscription tier, roster size and listing volume. Unverified agencies cannot publish listings until approved."
        portal="admin"
        title="Real Estate Agencies"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={<Building2 className="h-5 w-5" />} label="Agencies" value="68" />
        <Metric icon={<Crown className="h-5 w-5" />} label="Paid subscriptions" tone="gold" value="52" />
        <Metric icon={<Users className="h-5 w-5" />} label="Agents in agencies" tone="green" value="342" />
        <Metric label="Under review" tone="gold" value={adminAgencies.filter((a) => a.status !== "Active").length} />
      </div>

      <Panel className="mt-5" bodyClassName="p-0" title={`Agencies (${adminAgencies.length})`}>
        <ul className="divide-y divide-line">
          {adminAgencies.map((agency) => (
            <li className="flex flex-wrap items-center gap-4 p-4" key={agency.slug}>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brandsoft font-display text-[14px] font-extrabold text-primary">
                {agency.name.slice(0, 2).toUpperCase()}
              </span>
              <div className="min-w-[190px] flex-1">
                <p className="text-[13px] font-bold">{agency.name}</p>
                <p className="text-[11.5px] text-muted">{agency.city} · {agency.agents} agents · {agency.listings} listings</p>
                <Link className="text-[11.5px] font-semibold text-primary underline" href={`/agencies/${agency.slug}`}>
                  View public profile
                </Link>
              </div>
              <div className="text-[11.5px] text-muted">
                <p><span className="font-bold text-foreground">{agency.plan}</span> plan</p>
                <p className="inline-flex items-center gap-1"><Star className="h-3 w-3 fill-gold text-gold" /> {agency.rating}</p>
              </div>
              <Pill tone={agency.verified ? "green" : "gold"}>{agency.verified ? "Verified" : "Verification pending"}</Pill>
              <Pill tone={agency.status === "Active" ? "green" : "gold"}>{agency.status}</Pill>
              <button className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-[12px] font-semibold hover:border-primary/40" type="button">
                Manage account
              </button>
            </li>
          ))}
        </ul>
      </Panel>
    </PortalShell>
  )
}
