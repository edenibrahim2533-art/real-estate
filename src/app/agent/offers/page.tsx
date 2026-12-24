import type { Metadata } from "next"
import Link from "next/link"
import { Flag, Handshake, MessageSquare, Plus } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Metric, Panel, Pill } from "@/components/ee/ui"
import { etb } from "@/lib/ee-data"
import { agentOffers } from "@/lib/agent-data"

export const metadata: Metadata = {
  title: "Offers & Negotiation | EthioEstate Agent Workspace",
  description: "Log buyer offers, send counter-offers and track every negotiation to acceptance.",
}

const toneMap = { "Under Review": "gold", Negotiation: "gold", "Counter Sent": "blue", Accepted: "green" } as const

export default function AgentOffersPage() {
  return (
    <PortalShell portal="agent">
      <PageHeader
        actions={
          <button className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-[13px] font-bold text-cream" type="button">
            <Plus className="h-4 w-4" /> Log offer
          </button>
        }
        description="Every offer you have submitted or received, with the current counter amount and expiry so nothing lapses."
        portal="agent"
        title="Offers & Negotiation"
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <Metric icon={<Flag className="h-5 w-5" />} label="Open negotiations" tone="gold" value={agentOffers.filter((o) => o.status !== "Accepted").length} />
        <Metric icon={<Handshake className="h-5 w-5" />} label="Accepted this month" tone="green" value={agentOffers.filter((o) => o.status === "Accepted").length} />
        <Metric label="Offer value in play" tone="gold" value={etb(agentOffers.filter((o) => o.status !== "Accepted").reduce((sum, o) => sum + o.amount, 0))} />
      </div>

      <Panel className="mt-5" bodyClassName="p-0" title={`Offers (${agentOffers.length})`}>
        <ul className="divide-y divide-line">
          {agentOffers.map((offer) => (
            <li className="flex flex-wrap items-center gap-4 p-4" key={offer.ref}>
              <div className="min-w-[200px] flex-1">
                <p className="text-[13px] font-bold">{offer.ref} · {offer.property}</p>
                <p className="text-[11.5px] text-muted">Client: {offer.client} · Valid until {offer.validUntil}</p>
              </div>
              <span className="font-display text-[15px] font-extrabold">{etb(offer.amount)}</span>
              <Pill tone={toneMap[offer.status]}>{offer.status}</Pill>
              <div className="flex gap-2">
                <Link className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-[12px] font-semibold hover:border-primary/40" href="/agent/messages">
                  <MessageSquare className="h-3.5 w-3.5" /> Negotiate
                </Link>
                {offer.status !== "Accepted" && (
                  <button className="inline-flex h-9 items-center rounded-lg bg-primary px-3 text-[12px] font-bold text-cream" type="button">
                    Update counter
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </Panel>
    </PortalShell>
  )
}
