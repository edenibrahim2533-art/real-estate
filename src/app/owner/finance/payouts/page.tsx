import type { Metadata } from "next"
import Link from "next/link"
import { Check, Landmark, RefreshCw } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader, RouteTabs } from "@/components/ee/page-header"
import { Metric, Panel, Pill } from "@/components/ee/ui"
import { etb } from "@/lib/ee-data"
import { ownerPayoutMilestones, ownerPayouts } from "@/lib/owner-data"

export const metadata: Metadata = {
  title: "Payouts | EthioEstate Owner Portal",
  description: "Track milestone-based sale payouts and rental disbursements to your bank account.",
}

const financeTabs = [
  { label: "Overview", href: "/owner/finance" },
  { label: "Offers & Negotiation", href: "/owner/finance/offers" },
  { label: "Reservations & Wallet", href: "/owner/finance/reservations" },
  { label: "Payments", href: "/owner/finance/payments" },
  { label: "Payouts", href: "/owner/finance/payouts" },
  { label: "Leases & Rentals", href: "/owner/finance/leases" },
  { label: "Transactions", href: "/owner/finance/transactions" },
]

export default function OwnerPayoutsPage() {
  return (
    <PortalShell portal="owner">
      <PageHeader
        description="Sale proceeds are released by milestone; rent is disbursed after each tenant payment clears. Payouts go to your verified CBE account."
        portal="owner"
        title="Payouts"
      />
      <RouteTabs tabs={financeTabs} />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={<Landmark className="h-5 w-5" />} label="Paid to date" tone="green" value={etb(4_015_000)} />
        <Metric icon={<RefreshCw className="h-5 w-5" />} label="In progress" tone="gold" value={etb(7_400_000)} />
        <Metric label="Scheduled" value={etb(7_400_000)} />
        <Metric label="Next release" tone="gold" value="Jan 15, 2027" />
      </div>

      <Panel className="mt-5" title="Milestone-Based Payouts (Sale · ET-PR-10492)">
        <ol className="grid gap-3 sm:grid-cols-5">
          {ownerPayoutMilestones.map((milestone) => (
            <li className="rounded-xl border border-line p-3 text-center" key={milestone.label}>
              <span
                className={`mx-auto grid h-8 w-8 place-items-center rounded-full text-[12px] font-bold ${
                  milestone.active
                    ? "bg-goldsoft text-golddeep ring-2 ring-gold"
                    : milestone.done
                      ? "bg-ok text-white"
                      : "bg-surface text-muted ring-1 ring-line"
                }`}
              >
                {milestone.done && !milestone.active ? <Check className="h-4 w-4" /> : milestone.active ? "•" : ""}
              </span>
              <p className="mt-2 text-[11.5px] font-bold leading-4">{milestone.label}</p>
              <p className="text-[11px] text-muted">{milestone.pct}</p>
              <p className="text-[11.5px] font-semibold">{milestone.amount}</p>
              <p className={`text-[11px] font-semibold ${milestone.active ? "text-golddeep" : milestone.done ? "text-ok" : "text-muted"}`}>
                {milestone.state}
              </p>
            </li>
          ))}
        </ol>
      </Panel>

      <Panel className="mt-5" bodyClassName="p-0" title="Payout Records">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-[12.5px]">
            <thead className="border-b border-line text-[11px] uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Reference</th>
                <th className="px-4 py-2.5 font-semibold">Property</th>
                <th className="px-4 py-2.5 font-semibold">Milestone</th>
                <th className="px-4 py-2.5 font-semibold">Amount</th>
                <th className="px-4 py-2.5 font-semibold">Date</th>
                <th className="px-4 py-2.5 font-semibold">Method</th>
                <th className="px-4 py-2.5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {ownerPayouts.map((row) => (
                <tr key={row.ref}>
                  <td className="px-4 py-3 font-bold whitespace-nowrap">{row.ref}</td>
                  <td className="px-4 py-3">{row.property}</td>
                  <td className="px-4 py-3 text-muted">{row.milestone}</td>
                  <td className="px-4 py-3 font-bold whitespace-nowrap">{etb(row.amount)}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-muted">{row.date}</td>
                  <td className="px-4 py-3 text-muted">{row.method}</td>
                  <td className="px-4 py-3">
                    <Pill tone={row.status === "Scheduled" ? "gold" : row.status === "Released" ? "green" : "green"}>{row.status}</Pill>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-[12px] text-muted">
          <span>Payouts settle to CBE •••• 4821.</span>
          <Link className="font-semibold text-primary" href="/owner/finance/transactions">See full ledger →</Link>
        </div>
      </Panel>
    </PortalShell>
  )
}
