import type { Metadata } from "next"
import { Building2, Users } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Avatar, Metric, Panel, Pill } from "@/components/ee/ui"
import { adminOwners } from "@/lib/admin-data"

export const metadata: Metadata = {
  title: "Property Owners | EthioEstate Administration",
  description: "Verify owners, review their portfolios and delegate agents on their behalf.",
}

export default function AdminOwnersPage() {
  return (
    <PortalShell portal="admin">
      <PageHeader
        description="Individual and corporate owners with their portfolios, verification state and delegated agents."
        portal="admin"
        title="Property Owners"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={<Users className="h-5 w-5" />} label="Owners" value="4,215" />
        <Metric label="KYC verified" tone="green" value="3,940" />
        <Metric icon={<Building2 className="h-5 w-5" />} label="Listings owned" tone="gold" value="9,110" />
        <Metric label="Under review" tone="gold" value={adminOwners.filter((o) => o.status !== "Active").length} />
      </div>

      <Panel className="mt-5" bodyClassName="p-0" title={`Owners (${adminOwners.length})`}>
        <ul className="divide-y divide-line">
          {adminOwners.map((owner) => (
            <li className="flex flex-wrap items-center gap-4 p-4" key={owner.name}>
              <Avatar alt={owner.name} size={42} src={owner.avatar} ring={false} />
              <div className="min-w-[200px] flex-1">
                <p className="text-[13px] font-bold">{owner.name}</p>
                <p className="text-[11.5px] text-muted">{owner.email}</p>
                <p className="text-[11.5px] text-muted">Joined {owner.joined}</p>
              </div>
              <div className="text-[11.5px] text-muted">
                <p><span className="font-bold text-foreground">{owner.properties}</span> properties</p>
                <p><span className="font-bold text-foreground">{owner.agents}</span> agents</p>
              </div>
              <Pill tone={owner.kyc === "Verified" ? "green" : "gold"}>{owner.kyc}</Pill>
              <Pill tone={owner.status === "Active" ? "green" : "gold"}>{owner.status}</Pill>
              <button className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-[12px] font-semibold hover:border-primary/40" type="button">
                {owner.kyc === "Pending" ? "Review KYC" : "View portfolio"}
              </button>
            </li>
          ))}
        </ul>
      </Panel>
    </PortalShell>
  )
}
