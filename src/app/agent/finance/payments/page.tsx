import type { Metadata } from "next"
import { CalendarDays } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader, RouteTabs } from "@/components/ee/page-header"
import { Metric, Panel, Pill } from "@/components/ee/ui"
import { etb } from "@/lib/ee-data"
import { agentSchedule } from "@/lib/agent-data"

export const metadata: Metadata = {
  title: "Payment Schedules | EthioEstate Agent Workspace",
  description: "Rent collection schedule, deposits held and payment reminders for managed leases.",
}

const tabs = [
  { label: "Finance Overview", href: "/agent/finance" },
  { label: "Commissions", href: "/agent/finance/commissions" },
  { label: "Referrals", href: "/agent/finance/referrals" },
  { label: "Reservations & Wallet", href: "/agent/finance/reservations" },
  { label: "Leases & Rentals", href: "/agent/finance/leases" },
  { label: "Payment Schedules", href: "/agent/finance/payments" },
]

export default function AgentPaymentSchedulesPage() {
  return (
    <PortalShell portal="agent">
      <PageHeader
        description="When rent is due, what has cleared and how much is held in deposits. Reminders go out automatically three days before each due date."
        portal="agent"
        title="Payment Schedules"
      />
      <RouteTabs tabs={tabs} />

      <div className="grid gap-3 sm:grid-cols-3">
        <Metric icon={<CalendarDays className="h-5 w-5" />} label="Next collection" tone="gold" value="Jan 05, 2027" />
        <Metric label="Collected this month" tone="green" value={etb(45_000)} />
        <Metric label="Deposits held" value={etb(90_000)} />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Panel action={<span className="text-[11.5px] text-muted">APT-204 – 2BR Apartment</span>} bodyClassName="p-0" title="Rent Collection Schedule">
          <ul className="divide-y divide-line text-[12.5px]">
            {agentSchedule.map((row) => (
              <li className="flex items-center gap-3 px-4 py-3" key={row.date}>
                <span className="w-28 text-muted">{row.date}</span>
                <span className="font-bold">{etb(row.amount)}</span>
                <Pill className="ml-auto" tone={row.tone}>{row.status}</Pill>
              </li>
            ))}
          </ul>
        </Panel>

        <div className="space-y-3">
          <div className="rounded-2xl border border-line bg-card p-4">
            <p className="text-[10.5px] text-muted">Deposits</p>
            <p className="text-[13px] font-bold">{etb(90_000)}</p>
            <p className="text-[10.5px] text-muted">2 tenants</p>
          </div>
          <div className="rounded-2xl border border-line bg-goldsoft/70 p-4">
            <p className="text-[10.5px] text-muted">Renewals</p>
            <p className="text-[13px] font-bold">2 leases</p>
            <p className="text-[10.5px] text-muted">Due in 60 days</p>
          </div>
          <button className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-line bg-card text-[13px] font-semibold" type="button">
            Send payment reminders
          </button>
        </div>
      </div>
    </PortalShell>
  )
}
