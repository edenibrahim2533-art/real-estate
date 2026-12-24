import type { Metadata } from "next"
import { Download, Wallet } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Metric, Panel, Pill } from "@/components/ee/ui"
import { etb } from "@/lib/ee-data"
import { customerTransactions } from "@/lib/customer-data"

export const metadata: Metadata = {
  title: "Transactions | EthioEstate Customer Portal",
  description: "Your complete payment history: reservations, offer deposits, commissions and refunds.",
}

export default function CustomerTransactionsPage() {
  const total = customerTransactions.reduce((sum, row) => sum + row.amount, 0)

  return (
    <PortalShell portal="customer">
      <PageHeader
        actions={
          <button className="inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-card px-4 text-[13px] font-semibold" type="button">
            <Download className="h-4 w-4" /> Download statement
          </button>
        }
        description="Every payment you have made through EthioEstate, with the method used and the current status."
        portal="customer"
        title="Transactions"
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <Metric icon={<Wallet className="h-5 w-5" />} label="Total paid" tone="green" value={etb(total)} />
        <Metric label="Transactions" value={customerTransactions.length} />
        <Metric label="Pending" tone="gold" value={etb(0)} />
      </div>

      <Panel className="mt-5" bodyClassName="p-0" title="Transaction History">
        <ul className="divide-y divide-line">
          {customerTransactions.map((item) => (
            <li className="flex flex-wrap items-center gap-3 px-4 py-3.5 text-[12.5px]" key={`${item.label}-${item.date}`}>
              <span className="min-w-[200px] flex-1">
                <span className="block font-bold">{item.label}</span>
                <span className="block text-[11.5px] text-muted">{item.date} · {item.method}</span>
              </span>
              <span className="font-display text-[15px] font-extrabold whitespace-nowrap">{etb(item.amount)}</span>
              <Pill tone={item.tone}>{item.status}</Pill>
              <button className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-[12px] font-semibold hover:border-primary/40" type="button">
                Receipt
              </button>
            </li>
          ))}
        </ul>
      </Panel>
    </PortalShell>
  )
}
