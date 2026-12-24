import type { Metadata } from "next"
import { UserRound, Users } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Avatar, Metric, Panel, Pill } from "@/components/ee/ui"
import { adminCustomers } from "@/lib/admin-data"

export const metadata: Metadata = {
  title: "Customer Management | EthioEstate Administration",
  description: "Manage buyer and tenant accounts, their verification status and activity.",
}

export default function AdminCustomersPage() {
  return (
    <PortalShell portal="admin">
      <PageHeader
        description="Buyer and tenant accounts on EthioEstate. Support can open a read-only timeline of leads, viewings, reservations and payments for each customer."
        portal="admin"
        title="Customer Management"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={<Users className="h-5 w-5" />} label="Customers" value="9,482" />
        <Metric label="Active this month" tone="green" value="3,160" />
        <Metric label="KYC pending" tone="gold" value="48" />
        <Metric label="Restricted" tone="red" value={adminCustomers.filter((c) => c.status === "Restricted").length} />
      </div>

      <Panel className="mt-5" bodyClassName="p-0" title={`Customers (${adminCustomers.length})`}>
        <ul className="divide-y divide-line">
          {adminCustomers.map((customer) => (
            <li className="flex flex-wrap items-center gap-4 p-4" key={customer.email}>
              <Avatar alt={customer.name} size={42} src={customer.avatar} ring={false} />
              <div className="min-w-[200px] flex-1">
                <p className="text-[13px] font-bold">{customer.name}</p>
                <p className="text-[11.5px] text-muted">{customer.email} · {customer.phone}</p>
                <p className="text-[11.5px] text-muted">{customer.kind} · joined {customer.joined}</p>
              </div>
              <div className="text-[11.5px] text-muted">
                <p><span className="font-bold text-foreground">{customer.leads}</span> leads</p>
                <p><span className="font-bold text-foreground">{customer.viewings}</span> viewings</p>
              </div>
              <Pill tone={customer.kyc === "Verified" ? "green" : customer.kyc === "Pending" ? "gold" : "grey"}>{customer.kyc}</Pill>
              <Pill tone={customer.status === "Active" ? "green" : "red"}>{customer.status}</Pill>
              <button className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-[12px] font-semibold hover:border-primary/40" type="button">
                Open profile
              </button>
            </li>
          ))}
        </ul>
      </Panel>
    </PortalShell>
  )
}
