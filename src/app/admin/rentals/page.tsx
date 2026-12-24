import type { Metadata } from "next"
import Link from "next/link"
import { KeyRound, Wrench } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Metric, Panel, Pill } from "@/components/ee/ui"
import { etb } from "@/lib/ee-data"
import { adminLeases } from "@/lib/admin-data"

export const metadata: Metadata = {
  title: "Rentals & Leases | EthioEstate Administration",
  description: "Oversee active leases, rent collection and renewals across the marketplace.",
}

export default function AdminRentalsPage() {
  return (
    <PortalShell portal="admin">
      <PageHeader
        actions={
          <Link className="inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-card px-4 text-[13px] font-semibold" href="/admin/maintenance">
            <Wrench className="h-4 w-4" /> Maintenance desk
          </Link>
        }
        description="Platform-wide view of lease agreements between owners and tenants: rent amount, deposit, end date and renewal status."
        portal="admin"
        title="Rentals & Leases"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={<KeyRound className="h-5 w-5" />} label="Active leases" value="126" />
        <Metric label="Monthly rent under management" tone="green" value={etb(5_480_000)} />
        <Metric label="Expiring in 60 days" tone="gold" value="18" />
        <Metric label="Deposits held" value={etb(2_160_000)} />
      </div>

      <Panel className="mt-5" bodyClassName="p-0" title={`Leases (${adminLeases.length})`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-[12.5px]">
            <thead className="border-b border-line text-[11px] uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Lease</th>
                <th className="px-4 py-2.5 font-semibold">Tenant</th>
                <th className="px-4 py-2.5 font-semibold">Property</th>
                <th className="px-4 py-2.5 font-semibold">Monthly rent</th>
                <th className="px-4 py-2.5 font-semibold">Deposit</th>
                <th className="px-4 py-2.5 font-semibold">Ends</th>
                <th className="px-4 py-2.5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {adminLeases.map((lease) => (
                <tr key={lease.id}>
                  <td className="px-4 py-3 font-bold whitespace-nowrap">{lease.id}</td>
                  <td className="px-4 py-3">{lease.tenant}</td>
                  <td className="px-4 py-3 text-muted">{lease.property}</td>
                  <td className="px-4 py-3 font-bold whitespace-nowrap">{etb(lease.monthlyRent)}</td>
                  <td className="px-4 py-3 text-muted whitespace-nowrap">{etb(lease.deposit)}</td>
                  <td className="px-4 py-3 text-muted whitespace-nowrap">{lease.ends}</td>
                  <td className="px-4 py-3">
                    <Pill tone={lease.status === "Active" ? "green" : "gold"}>{lease.status}</Pill>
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
