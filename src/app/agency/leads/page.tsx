import type { Metadata } from "next"
import Link from "next/link"
import { Phone, Send, Video } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Avatar, Metric, Panel, Pill } from "@/components/ee/ui"
import { IMG, etb } from "@/lib/ee-data"
import { agentCrmLeads } from "@/lib/agent-data"

export const metadata: Metadata = {
  title: "Leads & CRM | EthioEstate Agency Workspace",
  description: "Distribute leads across your agency team and keep masked client conversations in one CRM.",
}

const clients = [
  { name: "Tigist M.", preview: "3 Bedroom Apartment · 2 min ago", unread: 2, avatar: IMG.avatarAgent, active: true },
  { name: "Henok D.", preview: "Villa – Gelan · 15 min ago", unread: 0, avatar: IMG.avatarCustomer, active: false },
  { name: "Meklam A.", preview: "Office Space · 1 hour ago", unread: 0, avatar: IMG.avatarOwner, active: false },
]

export default function AgencyLeadsPage() {
  return (
    <PortalShell portal="agency">
      <PageHeader
        description="Agency-level lead inbox and team pipeline. Assign leads to agents, monitor response times and message clients through masked chat."
        portal="agency"
        title="Leads & CRM"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Open leads" value="24" hint="+9 this week" />
        <Metric label="Pipeline value" tone="gold" value={etb(945_000)} />
        <Metric label="Avg. response" tone="green" value="14 min" />
        <Metric label="Unassigned" tone="gold" value="3" />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <Panel bodyClassName="p-0" title="Team Pipeline">
          <ul className="divide-y divide-line">
            {agentCrmLeads.map((lead, index) => (
              <li className="flex flex-wrap items-center gap-3 p-4" key={lead.id}>
                <div className="min-w-[180px] flex-1">
                  <p className="text-[13px] font-bold">{lead.client}</p>
                  <p className="text-[11.5px] text-muted">{lead.property}</p>
                  <p className="text-[11px] text-muted">Assigned: {["Mekdes T.", "Bereket T.", "Meri S.", "Hanna M.", "Samuel T."][index]}</p>
                </div>
                <span className="text-[12.5px] font-bold">{etb(lead.value)}</span>
                <Pill tone={lead.tone}>{lead.stage}</Pill>
                <button className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-[12px] font-semibold hover:border-primary/40" type="button">
                  Reassign
                </button>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel
          action={
            <span className="flex gap-2 text-primary">
              <Phone className="h-4 w-4" />
              <Video className="h-4 w-4" />
            </span>
          }
          title="Client Communication"
        >
          <p className="text-[11.5px] text-muted">Connect with clients securely using masked chat, calls and live tours.</p>
          <ul className="mt-3 space-y-2">
            {clients.map((client) => (
              <li
                className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 ${client.active ? "border-primary/40 bg-brandsoft/60" : "border-line"}`}
                key={client.name}
              >
                <Avatar alt={client.name} size={32} src={client.avatar} ring={false} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12px] font-bold">{client.name}</span>
                  <span className="block truncate text-[10.5px] text-muted">{client.preview}</span>
                </span>
                {client.unread > 0 && (
                  <span className="grid h-4 w-4 place-items-center rounded-full bg-danger text-[9px] font-bold text-white">{client.unread}</span>
                )}
              </li>
            ))}
          </ul>
          <div className="mt-3 flex flex-col rounded-xl border border-line">
            <div className="flex items-center gap-2 border-b border-line px-3 py-2">
              <Avatar alt="Tigist M." size={28} src={IMG.avatarAgent} ring={false} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12px] font-bold">Tigist M.</span>
                <span className="block truncate text-[10px] text-muted">Viewing request · Masked ID C-4827</span>
              </span>
              <a aria-label="Call client" href="tel:+251900000000"><Phone className="h-3.5 w-3.5 text-primary" /></a>
              <Link aria-label="Start video tour" href="/agency/cotour"><Video className="h-3.5 w-3.5 text-primary" /></Link>
            </div>
            <div className="space-y-2.5 p-3 text-[11.5px]">
              <p className="max-w-[90%] rounded-2xl rounded-bl-md bg-surface px-3 py-2">
                I am interested in the 3 bedroom apartment in Bole. Can we schedule a viewing?
                <span className="mt-1 block text-[10px] text-muted">10:24 AM</span>
              </p>
              <p className="ml-auto max-w-[90%] rounded-2xl rounded-br-md bg-brandsoft px-3 py-2">
                Of course. We can arrange a viewing tomorrow at 11:00 AM. Shall I confirm?
                <span className="mt-1 block text-right text-[10px] text-muted">10:31 AM ✓✓</span>
              </p>
            </div>
            <div className="mt-auto flex items-center gap-2 border-t border-line px-3 py-2">
              <label className="sr-only" htmlFor="agency-chat">Type a message</label>
              <input className="w-full bg-transparent text-[11.5px] outline-none" id="agency-chat" placeholder="Type a message..." />
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-cream"><Send className="h-3.5 w-3.5" /></span>
            </div>
          </div>
        </Panel>
      </div>
    </PortalShell>
  )
}
