import type { Metadata } from "next"
import { Handshake, Plus } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Metric, Panel, Pill } from "@/components/ee/ui"
import { agentCollaborations } from "@/lib/agent-data"

export const metadata: Metadata = {
  title: "Collaborations | EthioEstate Agent Workspace",
  description: "Co-listing deals and commission splits with other agents and agencies.",
}

export default function AgentCollaborationsPage() {
  return (
    <PortalShell portal="agent">
      <PageHeader
        actions={
          <button className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-[13px] font-bold text-cream" type="button">
            <Plus className="h-4 w-4" /> New collaboration
          </button>
        }
        description="Co-list, share leads and split commissions with other verified agents and agencies. Every split is recorded on the deal."
        portal="agent"
        title="Collaborations"
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <Metric icon={<Handshake className="h-5 w-5" />} label="Active deals" value="14" />
        <Metric label="Partners" tone="gold" value="6" />
        <Metric label="Commission shared (2026)" tone="green" value="ETB 312,000" />
      </div>

      <Panel className="mt-5" bodyClassName="p-0" title="Co-Listing Deals">
        <ul className="divide-y divide-line">
          {agentCollaborations.map((deal) => (
            <li className="flex flex-wrap items-center gap-4 p-4" key={deal.title}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt="" className="h-14 w-20 rounded-xl object-cover" src={deal.image} />
              <div className="min-w-[200px] flex-1">
                <p className="text-[13px] font-bold">{deal.title}</p>
                <p className="text-[11.5px] text-muted">{deal.parties}</p>
                <p className="text-[11.5px] text-muted">{deal.property}</p>
              </div>
              <Pill tone={deal.tone}>{deal.status}</Pill>
              <button className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-[12px] font-semibold hover:border-primary/40" type="button">
                Deal details
              </button>
            </li>
          ))}
        </ul>
      </Panel>
    </PortalShell>
  )
}
