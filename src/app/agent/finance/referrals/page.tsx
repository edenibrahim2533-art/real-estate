import type { Metadata } from "next"
import { TrendingUp } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader, RouteTabs } from "@/components/ee/page-header"
import { Metric, Panel, Pill } from "@/components/ee/ui"
import { etb } from "@/lib/ee-data"
import { agentReferrals } from "@/lib/agent-data"

export const metadata: Metadata = {
  title: "Referrals | EthioEstate Agent Workspace",
  description: "Referral leads, commission bonuses and approval status for your agent network.",
}

const tabs = [
  { label: "Finance Overview", href: "/agent/finance" },
  { label: "Commissions", href: "/agent/finance/commissions" },
  { label: "Referrals", href: "/agent/finance/referrals" },
  { label: "Reservations & Wallet", href: "/agent/finance/reservations" },
  { label: "Leases & Rentals", href: "/agent/finance/leases" },
  { label: "Payment Schedules", href: "/agent/finance/payments" },
]

export default function AgentReferralsPage() {
  return (
    <PortalShell portal="agent">
      <PageHeader
        description="When another agent closes a deal you referred, the referral bonus is tracked here until it is approved and paid."
        portal="agent"
        title="Referrals"
      />
      <RouteTabs tabs={tabs} />

      <div className="grid gap-3 sm:grid-cols-3">
        <Metric icon={<TrendingUp className="h-5 w-5" />} label="Referral leads" value="38" hint="+9 this week" />
        <Metric label="Commission (pipeline)" tone="gold" value={etb(945_000)} />
        <Metric label="Commission (paid)" tone="green" value={etb(312_000)} />
      </div>

      <Panel className="mt-5" bodyClassName="p-0" title={`Recent Referrals (${agentReferrals.length})`}>
        <ul className="divide-y divide-line">
          {agentReferrals.map((item) => (
            <li className="flex flex-wrap items-center gap-3 p-4 text-[12.5px]" key={item.ref}>
              <span className="min-w-[180px] flex-1">
                <span className="block font-bold">{item.ref}</span>
                <span className="block text-[11.5px] text-muted">Referred by {item.by}</span>
              </span>
              <span className="font-display text-[15px] font-extrabold">{item.amount}</span>
              <Pill tone={item.tone}>{item.status}</Pill>
              {item.status === "Pending" && (
                <button className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-[12px] font-semibold hover:border-primary/40" type="button">
                  Request approval
                </button>
              )}
            </li>
          ))}
        </ul>
      </Panel>
    </PortalShell>
  )
}
