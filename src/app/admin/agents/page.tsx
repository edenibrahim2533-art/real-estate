import type { Metadata } from "next"
import { BadgeCheck, Check, Star, X } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Avatar, Metric, Panel, Pill } from "@/components/ee/ui"
import { adminAgents } from "@/lib/admin-data"

export const metadata: Metadata = {
  title: "Agents & Brokers | EthioEstate Administration",
  description: "Review agent licence applications, manage verified agents and monitor performance.",
}

export default function AdminAgentsPage() {
  const pending = adminAgents.filter((agent) => agent.status === "Pending approval")

  return (
    <PortalShell portal="admin">
      <PageHeader
        description="Licensed agents and brokers operating on the marketplace. Pending applications need a licence and KYC review from the approvals queue."
        portal="admin"
        title="Agents & Brokers"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={<BadgeCheck className="h-5 w-5" />} label="Verified agents" tone="green" value="128" />
        <Metric label="Pending approval" tone="gold" value={pending.length} />
        <Metric icon={<Star className="h-5 w-5" />} label="Avg. rating" tone="gold" value="4.8 / 5" />
        <Metric label="Deals closed (YTD)" value="312" />
      </div>

      <Panel className="mt-5" bodyClassName="p-0" title={`Agents (${adminAgents.length})`}>
        <ul className="divide-y divide-line">
          {adminAgents.map((agent) => (
            <li className="flex flex-wrap items-center gap-4 p-4" key={agent.name}>
              <Avatar alt={agent.name} size={42} src={agent.avatar} ring={false} />
              <div className="min-w-[200px] flex-1">
                <p className="text-[13px] font-bold">{agent.name}</p>
                <p className="text-[11.5px] text-muted">{agent.agency} · License {agent.license}</p>
              </div>
              <div className="text-[11.5px] text-muted">
                <p><span className="font-bold text-foreground">{agent.listings}</span> listings</p>
                <p><span className="font-bold text-foreground">{agent.deals}</span> deals</p>
              </div>
              <Pill tone="gold">★ {agent.rating}</Pill>
              <Pill tone={agent.kyc === "Verified" ? "green" : "gold"}>{agent.kyc}</Pill>
              <Pill tone={agent.status === "Active" ? "green" : agent.status === "On leave" ? "grey" : "gold"}>{agent.status}</Pill>
              {agent.status === "Pending approval" ? (
                <div className="flex gap-2">
                  <button className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-[12px] font-bold text-cream" type="button">
                    <Check className="h-3.5 w-3.5" /> Approve
                  </button>
                  <button className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-danger/30 px-3 text-[12px] font-semibold text-danger" type="button">
                    <X className="h-3.5 w-3.5" /> Reject
                  </button>
                </div>
              ) : (
                <button className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-[12px] font-semibold hover:border-primary/40" type="button">
                  View profile
                </button>
              )}
            </li>
          ))}
        </ul>
      </Panel>
    </PortalShell>
  )
}
