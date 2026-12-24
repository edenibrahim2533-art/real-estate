import type { Metadata } from "next"
import Link from "next/link"
import {
  CalendarClock,
  Check,
  FileText,
  MapPin,
  MessageSquare,
  Phone,
  Plus,
  Users,
} from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Metric, Panel, Pill } from "@/components/ee/ui"
import { etb } from "@/lib/ee-data"
import { agentCrmLeads, agentLead, agentTimeline } from "@/lib/agent-data"

export const metadata: Metadata = {
  title: "Leads & CRM | EthioEstate Agent Workspace",
  description: "Follow up on leads, track pipeline stages and keep every client conversation on record.",
}

const stages = ["New", "Contacted", "Viewing", "Offer", "Won"]

export default function AgentLeadsPage() {
  return (
    <PortalShell portal="agent">
      <PageHeader
        actions={
          <button className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-[13px] font-bold text-cream" type="button">
            <Plus className="h-4 w-4" /> Add lead
          </button>
        }
        description="A single pipeline for every buyer, seller and renter you are working with. Open the active lead for contact details, timeline and follow-up actions."
        portal="agent"
        title="Leads & CRM"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={<Users className="h-5 w-5" />} label="Open leads" value={agentCrmLeads.length + 19} />
        <Metric icon={<Check className="h-5 w-5" />} label="Won this month" tone="green" value="6" />
        <Metric label="Pipeline value" tone="gold" value={etb(945_000)} />
        <Metric label="Avg. response time" value="14 min" hint="−3 min vs last week" />
      </div>

      <div className="mt-5 flex flex-wrap gap-2 rounded-2xl border border-line bg-card p-2 shadow-card">
        {stages.map((stage) => {
          const count = agentCrmLeads.filter((lead) => lead.stage === stage).length
          return (
            <span
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-surface px-3 text-[12px] font-semibold text-foreground/75"
              key={stage}
            >
              {stage}
              <span className="rounded-full bg-card px-1.5 text-[10px] font-bold">{count}</span>
            </span>
          )
        })}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <Panel bodyClassName="p-0" title={`Pipeline (${agentCrmLeads.length})`}>
          <ul className="divide-y divide-line">
            {agentCrmLeads.map((lead) => (
              <li className="flex flex-wrap items-center gap-3 p-4" key={lead.id}>
                <div className="min-w-[180px] flex-1">
                  <p className="text-[13px] font-bold">{lead.client}</p>
                  <p className="text-[11.5px] text-muted">{lead.id} · {lead.property}</p>
                </div>
                <span className="text-[12.5px] font-bold">{etb(lead.value)}</span>
                <Pill tone={lead.tone}>{lead.stage}</Pill>
                <span className="w-full text-[11.5px] text-muted sm:w-auto">Next: {lead.next}</span>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel
          action={<Pill tone="green">{agentLead.status}</Pill>}
          icon={<FileText className="h-4 w-4 text-primary" />}
          title={`Lead Details · ${agentLead.ref}`}
        >
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt={agentLead.name} className="h-12 w-12 rounded-full object-cover" src={agentLead.avatar} />
            <div>
              <p className="text-[13.5px] font-bold">{agentLead.name}</p>
              <p className="text-[11.5px] text-ok">{agentLead.type}</p>
            </div>
          </div>
          <ul className="mt-3 space-y-1.5 text-[12px] text-muted">
            <li className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" /> {agentLead.phone}</li>
            <li className="flex items-center gap-1.5"><MessageSquare className="h-3.5 w-3.5" /> {agentLead.email}</li>
            <li>Preferred: {agentLead.preference}</li>
            <li>Budget: {etb(agentLead.budget)}</li>
            <li className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> Location: {agentLead.location}</li>
          </ul>

          <p className="mt-4 text-[12px] font-bold">Activity timeline</p>
          <ul className="mt-2 space-y-3">
            {agentTimeline.map((item) => (
              <li className="flex gap-2.5" key={item.title}>
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-ok text-white">
                  <Check className="h-3 w-3" />
                </span>
                <span>
                  <span className="block text-[12px] font-semibold">{item.title}</span>
                  <span className="block text-[10.5px] text-muted">{item.time}</span>
                  {item.highlight && <Pill className="mt-1" tone="gold">View check-in</Pill>}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex flex-wrap gap-2">
            <button className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-3.5 text-[12px] font-bold text-cream" type="button">
              <FileText className="h-4 w-4" /> Log follow-up
            </button>
            <Link className="inline-flex h-10 items-center gap-2 rounded-xl border border-line px-3.5 text-[12px] font-semibold" href="/agent/viewings">
              <CalendarClock className="h-4 w-4" /> Schedule visit
            </Link>
            <button className="inline-flex h-10 items-center gap-2 rounded-xl border border-line px-3.5 text-[12px] font-semibold" type="button">
              <Plus className="h-4 w-4" /> Add note
            </button>
          </div>
        </Panel>
      </div>
    </PortalShell>
  )
}
