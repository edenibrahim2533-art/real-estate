import type { Metadata } from "next"
import { ArrowDownLeft, ArrowUpRight, CreditCard, Wallet } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Card, Metric, Panel, Pill } from "@/components/ee/ui"
import { etb } from "@/lib/ee-data"
import { adminPaymentMethods, adminPayouts } from "@/lib/admin-data"

export const metadata: Metadata = {
  title: "Payments & Wallet | EthioEstate Administration",
  description: "Monitor payment gateway volumes, holding wallet balances and payout records.",
}

export default function AdminPaymentsPage() {
  return (
    <PortalShell portal="admin">
      <PageHeader
        description="Gateway volumes by provider, the reservation holding wallet and every incoming or outgoing transaction."
        portal="admin"
        title="Payments & Wallet"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={<CreditCard className="h-5 w-5" />} label="Collected (30 days)" tone="green" value={etb(10_830_000)} />
        <Metric icon={<Wallet className="h-5 w-5" />} label="Wallet held" tone="gold" value={etb(18_750_000)} />
        <Metric icon={<ArrowUpRight className="h-5 w-5" />} label="Paid out (30 days)" value={etb(6_420_000)} />
        <Metric label="Pending settlement" tone="gold" value={etb(940_000)} />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
        <div className="space-y-5">
          <Panel icon={<CreditCard className="h-4 w-4 text-primary" />} title="Payments by Method">
            <ul className="space-y-2.5 text-[12.5px]">
              {adminPaymentMethods.map((payment) => (
                <li className="flex items-center justify-between gap-3" key={payment.name}>
                  <span className="font-semibold">{payment.name}</span>
                  <span className="font-display font-extrabold">{etb(payment.amount)}</span>
                  <Pill tone={payment.status === "Successful" ? "green" : "gold"}>{payment.status}</Pill>
                </li>
              ))}
            </ul>
          </Panel>

          <Card className="bg-gradient-to-br from-deep to-forest p-5 text-cream">
            <p className="text-[11.5px] text-cream/70">Reservation holding wallet</p>
            <p className="font-display text-[24px] font-extrabold">{etb(18_750_000)}</p>
            <p className="mt-1 text-[11.5px] leading-5 text-cream/70">Reconciled daily against the gateway settlement report.</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button className="inline-flex h-9 items-center justify-center rounded-xl bg-cream text-[12px] font-bold text-deep" type="button">
                Reconcile
              </button>
              <button className="inline-flex h-9 items-center justify-center rounded-xl border border-cream/30 text-[12px] font-bold" type="button">
                Export ledger
              </button>
            </div>
          </Card>
        </div>

        <Panel bodyClassName="p-0" icon={<Wallet className="h-4 w-4 text-primary" />} title="Recent Transactions">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-[12px]">
              <thead className="border-b border-line text-[10.5px] uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Ref.</th>
                  <th className="px-2 py-2.5 font-semibold">Party</th>
                  <th className="px-2 py-2.5 font-semibold">Description</th>
                  <th className="px-2 py-2.5 font-semibold">Amount</th>
                  <th className="px-2 py-2.5 font-semibold">Date</th>
                  <th className="px-4 py-2.5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {adminPayouts.map((row) => (
                  <tr key={row.ref}>
                    <td className="px-4 py-3 font-bold whitespace-nowrap">{row.ref}</td>
                    <td className="px-2 py-3">{row.party}</td>
                    <td className="px-2 py-3 text-muted">{row.desc}</td>
                    <td className="px-2 py-3 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 font-bold">
                        {row.direction === "In" ? <ArrowDownLeft className="h-3.5 w-3.5 text-ok" /> : <ArrowUpRight className="h-3.5 w-3.5 text-golddeep" />}
                        {etb(row.amount)}
                      </span>
                    </td>
                    <td className="px-2 py-3 text-muted whitespace-nowrap">{row.date}</td>
                    <td className="px-4 py-3"><Pill tone={row.status === "Paid" ? "green" : "gold"}>{row.status}</Pill></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </PortalShell>
  )
}
