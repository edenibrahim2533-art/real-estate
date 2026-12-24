import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  CalendarDays,
  Clock,
  Flag,
  Handshake,
  Plus,
  Radio,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageBreadcrumbs } from "@/components/ee/page-header"
import { Card, IconBox, Metric, Panel, Pill } from "@/components/ee/ui"
import { IMG, etb } from "@/lib/ee-data"
import { agentCrmLeads, agentLead, agentOwnerApprovals } from "@/lib/agent-data"

export const metadata: Metadata = {
  title: "Agent Dashboard | EthioEstate Agent Workspace",
  description: "Overview of your leads, listings, approvals and operations across the agent workspace.",
}

const modules = [
  { label: "Leads & CRM", desc: "Pipeline, follow-ups and active lead details.", href: "/agent/leads", icon: Flag, meta: "24 open leads" },
  { label: "Viewings & Appointments", desc: "Scheduled viewings, on-site check-ins and tour modes.", href: "/agent/viewings", icon: CalendarDays, meta: "3 upcoming" },
  { label: "My Listings", desc: "Performance and status for every property you represent.", href: "/agent/properties", icon: BadgeCheck, meta: "12 listings" },
  { label: "Commissions", desc: "Four-party splits, milestones and payout status.", href: "/agent/finance/commissions", icon: Handshake, meta: "ETB 480,000 active" },
  { label: "Dispatch & Field", desc: "Live dispatch queue and GPS field check-ins.", href: "/agent/dispatch", icon: Radio, meta: "Auto dispatch on" },
  { label: "Reports & Analytics", desc: "Leads, conversions and top-performing properties.", href: "/agent/reports", icon: BarChart3, meta: "+40% conversions" },
]

export default function AgentOperationsPage() {
  return (
    <PortalShell portal="agent">
      <PageBreadcrumbs portal="agent" />
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-golddeep">Agent Workspace</p>
          <h1 className="mt-1 font-display text-[28px] font-extrabold leading-tight">Hybrid Agent Operations</h1>
          <p className="mt-1 text-[13px] text-muted">
            Applications, approvals, dispatch, leads and finance each have a dedicated page from the sidebar.
          </p>
        </div>
        <Link
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-[13px] font-bold text-cream transition hover:bg-deep"
          href="/agent/properties"
        >
          <Plus className="h-4 w-4" /> My Listings
        </Link>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <Metric icon={<Users className="h-5 w-5" />} label="Active Leads" value="24" hint="+9 this week" />
        <Metric icon={<BadgeCheck className="h-5 w-5" />} label="My Listings" tone="green" value="12" />
        <Metric icon={<Clock className="h-5 w-5" />} label="Pending Approvals" tone="gold" value="7" />
        <Metric icon={<Handshake className="h-5 w-5" />} label="Collaborations" tone="gold" value="14" />
        <Metric icon={<TrendingUp className="h-5 w-5" />} label="Commission pipeline" value={etb(945_000)} />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-2">
          <div className="grid gap-3 sm:grid-cols-2">
            {modules.map(({ label, desc, href, icon: Icon, meta }) => (
              <Link
                className="group flex gap-3 rounded-2xl border border-line bg-card p-4 shadow-card transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lift"
                href={href}
                key={href}
              >
                <IconBox>
                  <Icon className="h-5 w-5" />
                </IconBox>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-[15px] font-bold">{label}</p>
                  <p className="mt-0.5 text-[12px] leading-5 text-muted">{desc}</p>
                  <p className="mt-2 inline-flex items-center gap-1 text-[11.5px] font-semibold text-primary">
                    {meta} <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                  </p>
                </div>
              </Link>
            ))}
          </div>

          <Panel
            action={<Link className="text-[12px] font-semibold text-primary" href="/agent/leads">Open CRM →</Link>}
            bodyClassName="p-0"
            title="Priority Pipeline"
          >
            <ul className="divide-y divide-line text-[12.5px]">
              {agentCrmLeads.slice(0, 4).map((lead) => (
                <li className="flex flex-wrap items-center gap-3 px-4 py-3" key={lead.id}>
                  <span className="min-w-[180px] flex-1">
                    <span className="block font-bold">{lead.client}</span>
                    <span className="block text-[11.5px] text-muted">{lead.id} · {lead.property}</span>
                  </span>
                  <span className="font-bold">{etb(lead.value)}</span>
                  <Pill tone={lead.tone}>{lead.stage}</Pill>
                  <span className="text-[11.5px] text-muted">{lead.next}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </div>

        <div className="space-y-5">
          <Panel title={`Active Lead · ${agentLead.ref}`} action={<Link className="text-[12px] font-semibold text-primary" href="/agent/leads">Open →</Link>}>
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt={agentLead.name} className="h-12 w-12 rounded-full object-cover" src={agentLead.avatar} />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-bold">{agentLead.name}</p>
                <p className="text-[11.5px] text-ok">{agentLead.type}</p>
              </div>
              <Pill tone="green">{agentLead.status}</Pill>
            </div>
            <dl className="mt-3 space-y-1.5 text-[12px] text-muted">
              <div className="flex justify-between gap-3"><dt>Budget</dt><dd className="font-semibold text-foreground">{etb(agentLead.budget)}</dd></div>
              <div className="flex justify-between gap-3"><dt>Preferred</dt><dd className="font-semibold text-foreground">{agentLead.preference}</dd></div>
              <div className="flex justify-between gap-3"><dt>Area</dt><dd className="font-semibold text-foreground">{agentLead.location}</dd></div>
            </dl>
          </Panel>

          <Panel title="Owner Approvals" action={<Link className="text-[12px] font-semibold text-primary" href="/agent/approvals">View all →</Link>}>
            <ul className="space-y-3">
              {agentOwnerApprovals.slice(0, 2).map((item) => (
                <li className="flex items-center gap-3" key={item.title}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img alt={item.title} className="h-12 w-16 rounded-lg object-cover" src={item.image} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-bold">{item.title}</p>
                    <p className="text-[11px] text-muted">Applied by {item.applicant}</p>
                  </div>
                  <Pill tone="gold">{item.tags[1]}</Pill>
                </li>
              ))}
            </ul>
          </Panel>

          <Card className="bg-gradient-to-r from-deep to-forest p-5 text-cream">
            <div className="flex items-center gap-3">
              <IconBox className="bg-cream/10 text-gold"><Wallet className="h-5 w-5" /></IconBox>
              <div>
                <p className="font-display text-[15px] font-bold">Finance &amp; Rentals</p>
                <p className="text-[12px] text-cream/70">Wallet, commissions, leases and payment schedules have their own pages.</p>
              </div>
            </div>
            <Link
              className="mt-4 inline-flex h-10 w-full items-center justify-center rounded-xl bg-cream text-[12.5px] font-bold text-deep"
              href="/agent/finance"
            >
              Open Finance Hub
            </Link>
          </Card>
        </div>
      </div>
    </PortalShell>
  )
}
