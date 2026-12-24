import type { Metadata } from "next"
import { FileText, Download } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader, RouteTabs } from "@/components/ee/page-header"
import { Metric, Panel, Pill } from "@/components/ee/ui"
import { etb } from "@/lib/ee-data"
import { ownerTransactions } from "@/lib/owner-data"

export const metadata: Metadata = {
  title: "Transaction History | EthioEstate Owner Portal",
  description: "Complete ledger of reservation deposits, rent receipts, payouts and commissions.",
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

export default function OwnerTransactionsPage() {
  const total = ownerTransactions.reduce((sum, row) => sum + row.amount, 0)

  return (
    <PortalShell portal="owner">
      <PageHeader
        actions={
          <button className="inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-card px-4 text-[13px] font-semibold" type="button">
            <Download className="h-4 w-4" /> Export statement
          </button>
        }
        description="Every credit and debit across reservations, rent, sale milestones and commissions, newest first."
        portal="owner"
        title="Transaction History"
      />
      <RouteTabs tabs={financeTabs} />

      <div className="grid gap-3 sm:grid-cols-3">
        <Metric icon={<FileText className="h-5 w-5" />} label="Transactions (90 days)" value={ownerTransactions.length} />
        <Metric icon={<FileText className="h-5 w-5" />} label="Total value" tone="green" value={etb(total)} />
        <Metric icon={<FileText className="h-5 w-5" />} label="Pending clearance" tone="gold" value={etb(0)} />
      </div>

      <Panel className="mt-5" bodyClassName="p-0" title="All Transactions">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-[12.5px]">
            <thead className="border-b border-line text-[11px] uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Date</th>
                <th className="px-4 py-2.5 font-semibold">Description</th>
                <th className="px-4 py-2.5 font-semibold">Method</th>
                <th className="px-4 py-2.5 font-semibold">Amount</th>
                <th className="px-4 py-2.5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {ownerTransactions.map((row) => (
                <tr key={`${row.date}-${row.desc}`}>
                  <td className="px-4 py-3 whitespace-nowrap text-muted">{row.date}</td>
                  <td className="px-4 py-3 font-semibold">{row.desc}</td>
                  <td className="px-4 py-3 text-muted">{row.method}</td>
                  <td className="px-4 py-3 font-bold whitespace-nowrap">{etb(row.amount)}</td>
                  <td className="px-4 py-3">
                    <Pill tone="green">{row.status}</Pill>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </PortalShell>
  )
}
