import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, CalendarClock, Handshake, KeyRound, TrendingUp, Wallet } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { IconBox, Metric, Panel, Pill } from "@/components/ee/ui"
import { etb } from "@/lib/ee-data"
import { agentCommissions, agentLeases, agentReferrals, agentSchedule } from "@/lib/agent-data"

export const metadata: Metadata = {
  title: "Finance Overview | EthioEstate Agent Workspace",
  description: "Commissions, referrals, reservation wallets, leases and payment schedules for agents.",
}

const modules = [
  { label: "Commissions", desc: "Four-party splits, milestones and payouts.", href: "/agent/finance/commissions", icon: Handshake, meta: `${agentCommissions.length} commission records` },
  { label: "Referrals", desc: "Referral leads, bonuses and approval status.", href: "/agent/finance/referrals", icon: TrendingUp, meta: `${agentReferrals.length} referrals` },
  { label: "Reservations & Wallet", desc: "Holding wallet, reservation payments and agreement.", href: "/agent/finance/reservations", icon: Wallet, meta: etb(24_000) + " balance" },
  { label: "Leases & Rentals", desc: "Active leases, tenants and renewals.", href: "/agent/finance/leases", icon: KeyRound, meta: `${agentLeases.length} active leases` },
  { label: "Payment Schedules", desc: "Rent collection schedule and deposit status.", href: "/agent/finance/payments", icon: CalendarClock, meta: "Next due Jan 05" },
]

export default function AgentFinancePage() {
  return (
    <PortalShell portal="agent">
      <PageHeader
        description="The finance hub links to a dedicated page per workflow, so commissions, referrals, reservations, leases and payment schedules never crowd one screen."
        portal="agent"
        title="Finance & Rental Management"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Total receivable" value={etb(2_450_000)} />
        <Metric label="Paid out" tone="gold" value={etb(1_320_000)} />
        <Metric label="Wallet balance" tone="green" value={etb(24_000)} />
        <Metric label="Active leases" tone="gold" value="12" />
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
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

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Panel action={<Link className="text-[12px] font-semibold text-primary" href="/agent/finance/commissions">View commissions →</Link>} bodyClassName="p-0" title="Recent Commission Activity">
          <ul className="divide-y divide-line text-[12.5px]">
            {agentCommissions.map((row) => (
              <li className="flex flex-wrap items-center gap-3 px-4 py-3" key={row.ref}>
                <span className="min-w-[180px] flex-1">
                  <span className="block font-semibold">{row.property}</span>
                  <span className="block text-[11px] text-muted">{row.ref} · {row.milestone} · {row.date}</span>
                </span>
                <span className="font-bold">{etb(row.share)}</span>
                <Pill tone={row.status === "Paid" ? "green" : "gold"}>{row.status}</Pill>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel action={<Link className="text-[12px] font-semibold text-primary" href="/agent/finance/payments">Schedule →</Link>} title="Next Rent Collection">
          <p className="text-[11.5px] text-muted">APT-204 – 2BR Apartment</p>
          <ul className="mt-2 divide-y divide-line text-[12px]">
            {agentSchedule.slice(0, 3).map((row) => (
              <li className="flex items-center gap-2 py-2.5" key={row.date}>
                <span className="w-24 text-muted">{row.date}</span>
                <span className="font-bold">{etb(row.amount)}</span>
                <Pill className="ml-auto" tone={row.tone}>{row.status}</Pill>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[11.5px] leading-5 text-muted">
            Deposits held: <span className="font-semibold text-foreground">{etb(90_000)}</span> · 2 renewals due within 60 days.
          </p>
        </Panel>
      </div>
    </PortalShell>
  )
}
