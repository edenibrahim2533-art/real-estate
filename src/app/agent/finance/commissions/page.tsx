import type { Metadata } from "next"
import { Check, Handshake } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader, RouteTabs } from "@/components/ee/page-header"
import { Metric, Panel, Pill } from "@/components/ee/ui"
import { etb } from "@/lib/ee-data"
import { agentCommissionDistribution, agentCommissionSteps, agentCommissions } from "@/lib/agent-data"

export const metadata: Metadata = {
  title: "Commissions | EthioEstate Agent Workspace",
  description: "Four-party commission splits, milestone releases and your payout records.",
}

const tabs = [
  { label: "Finance Overview", href: "/agent/finance" },
  { label: "Commissions", href: "/agent/finance/commissions" },
  { label: "Referrals", href: "/agent/finance/referrals" },
  { label: "Reservations & Wallet", href: "/agent/finance/reservations" },
  { label: "Leases & Rentals", href: "/agent/finance/leases" },
  { label: "Payment Schedules", href: "/agent/finance/payments" },
]

export default function AgentCommissionsPage() {
  return (
    <PortalShell portal="agent">
      <PageHeader
        description="Every sale is split transparently between owner, listing agent, buyer agent and the platform, and released stage by stage."
        portal="agent"
        title="Commissions"
      />
      <RouteTabs tabs={tabs} />

      <div className="grid gap-3 sm:grid-cols-3">
        <Metric icon={<Handshake className="h-5 w-5" />} label="Total commission (active)" tone="green" value={etb(480_000)} />
        <Metric label="Paid to date" tone="gold" value={etb(267_500)} />
        <Metric label="Scheduled" value={etb(192_000)} />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <Panel icon={<Handshake className="h-4 w-4 text-primary" />} title="Commission Payout (Four-Party)">
          <p className="text-[11.5px] text-muted">Property: 3 Bedroom Villa – Sarbet, Addis Ababa</p>
          <p className="mt-1 text-[11.5px] text-muted">Total commission</p>
          <p className="font-display text-[22px] font-extrabold text-primary">{etb(480_000)}</p>

          <ol className="mt-4 grid grid-cols-4 gap-1.5 text-center">
            {agentCommissionSteps.map((step) => (
              <li key={step.label}>
                <span
                  className={`mx-auto grid h-7 w-7 place-items-center rounded-full ${
                    step.active ? "bg-goldsoft text-golddeep ring-2 ring-gold" : step.done ? "bg-ok text-white" : "bg-surface text-muted ring-1 ring-line"
                  }`}
                >
                  {step.done && !step.active ? <Check className="h-3.5 w-3.5" /> : "•"}
                </span>
                <p className="mt-1.5 text-[10.5px] font-semibold leading-3.5">{step.label}</p>
                <p className="text-[10.5px] text-muted">{step.pct}</p>
                <p className="text-[11px] font-bold">{etb(step.amount)}</p>
              </li>
            ))}
          </ol>

          <p className="mt-4 text-[12px] font-bold">Payout distribution (current milestone: Contract)</p>
          <ul className="mt-2 grid grid-cols-2 gap-2">
            {agentCommissionDistribution.map((item) => (
              <li className="rounded-xl border border-line bg-surface/60 px-3 py-2" key={item.label}>
                <p className="text-[11px] text-muted">{item.label}</p>
                <p className="text-[12.5px] font-bold">{etb(item.amount)}</p>
                <p className="text-[11px] text-primary">{item.pct}</p>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel bodyClassName="p-0" title="Commission Records">
          <ul className="divide-y divide-line">
            {agentCommissions.map((row) => (
              <li className="p-4" key={row.ref}>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[13px] font-bold">{row.ref} · {row.property}</p>
                  <Pill className="ml-auto" tone={row.status === "Paid" ? "green" : "gold"}>{row.status}</Pill>
                </div>
                <p className="mt-1 text-[11.5px] text-muted">Milestone: {row.milestone} · {row.date}</p>
                <dl className="mt-2 grid grid-cols-2 gap-2 text-[12px]">
                  <div className="rounded-lg bg-surface/70 px-3 py-2">
                    <dt className="text-[10.5px] text-muted">Total commission</dt>
                    <dd className="font-bold">{etb(row.total)}</dd>
                  </div>
                  <div className="rounded-lg bg-brandsoft px-3 py-2">
                    <dt className="text-[10.5px] text-muted">Your share</dt>
                    <dd className="font-bold text-primary">{etb(row.share)}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </PortalShell>
  )
}
