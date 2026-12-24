import type { Metadata } from "next"
import Link from "next/link"
import { CalendarDays, KeyRound, RefreshCw } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader, RouteTabs } from "@/components/ee/page-header"
import { Panel, Pill, Progress } from "@/components/ee/ui"
import { IMG, etb } from "@/lib/ee-data"
import { ownerLeases, ownerRentalSchedule } from "@/lib/owner-data"

export const metadata: Metadata = {
  title: "Leases & Rentals | EthioEstate Owner Portal",
  description: "Manage active leases, rent payment schedules and renewals for your rental properties.",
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

export default function OwnerLeasesPage() {
  const active = ownerLeases.filter((lease) => lease.status === "Active")
  const expiring = ownerLeases.filter((lease) => lease.status === "Expiring Soon")

  return (
    <PortalShell portal="owner">
      <PageHeader
        description="Rental operations in one place: lease terms, tenant details, the rent schedule and renewals before they expire."
        portal="owner"
        title="Leases & Rentals"
      />
      <RouteTabs tabs={financeTabs} />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <Panel
          action={<span className="text-[11.5px] text-muted">{active.length} active · {expiring.length} expiring soon</span>}
          bodyClassName="p-0"
          icon={<KeyRound className="h-4 w-4 text-primary" />}
          title="My Leases"
        >
          <ul className="divide-y divide-line">
            {ownerLeases.map((lease) => (
              <li className="flex flex-wrap items-start gap-4 p-4" key={lease.id}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img alt="Lease property" className="h-16 w-20 rounded-xl object-cover" src={IMG.apartment} />
                <div className="min-w-[220px] flex-1">
                  <p className="flex flex-wrap items-center gap-2 text-[13px] font-bold">
                    Lease #{lease.id}
                    <Pill tone={lease.status === "Active" ? "green" : "gold"}>{lease.status}</Pill>
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-muted">Tenant: {lease.tenant}</p>
                  <p className="text-[11.5px] text-muted">Property: {lease.property}</p>
                  <p className="text-[11.5px] text-muted">Period: {lease.period}</p>
                  <p className="mt-1 text-[11.5px] font-semibold text-golddeep">Renewal due in {lease.renewalDue}</p>
                </div>
                <div className="ml-auto text-right">
                  <p className="text-[11px] text-muted">Monthly rent</p>
                  <p className="font-display text-[15px] font-extrabold">{etb(lease.monthlyRent)}</p>
                  <p className="text-[11px] text-muted">Deposit</p>
                  <p className="text-[13px] font-bold">{etb(lease.deposit)}</p>
                </div>
                <div className="flex w-full flex-wrap gap-2 border-t border-line pt-3">
                  <button className="inline-flex h-9 items-center rounded-xl border border-line px-3.5 text-[12px] font-semibold hover:border-primary/40" type="button">
                    Manage lease
                  </button>
                  <button className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line px-3.5 text-[12px] font-semibold hover:border-primary/40" type="button">
                    <RefreshCw className="h-3.5 w-3.5" /> Start renewal
                  </button>
                  <Link className="inline-flex h-9 items-center rounded-xl border border-line px-3.5 text-[12px] font-semibold hover:border-primary/40" href="/owner/messages">
                    Message tenant
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </Panel>

        <div className="space-y-5">
          <Panel
            action={<span className="text-[11.5px] text-muted">Lease #L-1043</span>}
            icon={<CalendarDays className="h-4 w-4 text-primary" />}
            title="Rental Payment Schedule"
          >
            <ul className="divide-y divide-line text-[12.5px]">
              {ownerRentalSchedule.map((row) => (
                <li className="flex items-center gap-3 py-2.5" key={row.period}>
                  <span className="w-[72px] font-semibold">{row.period}</span>
                  <span className="font-bold">{etb(row.amount)}</span>
                  <span className="ml-auto text-[11.5px] text-muted">Due {row.due}</span>
                  <Pill tone={row.status === "Paid" ? "green" : row.status === "Upcoming" ? "gold" : "grey"}>{row.status}</Pill>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel icon={<RefreshCw className="h-4 w-4 text-primary" />} title="Lease Renewal">
            <div className="rounded-xl bg-goldsoft/70 px-4 py-4 text-center">
              <p className="text-[12px] text-muted">Lease #L-1043 will expire in</p>
              <p className="mt-1 font-display text-[20px] font-extrabold text-foreground">160 days (May 31, 2027)</p>
            </div>
            <div className="mt-3 grid gap-2">
              <button className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary text-[13px] font-bold text-cream" type="button">
                <RefreshCw className="h-4 w-4" /> Start renewal
              </button>
              <button className="inline-flex h-11 items-center justify-center rounded-xl border border-line text-[13px] font-semibold" type="button">
                Update terms
              </button>
            </div>
            <div className="mt-4">
              <p className="flex items-center justify-between text-[11.5px] font-semibold text-muted">
                <span>Lease term progress</span>
                <span>54%</span>
              </p>
              <Progress className="mt-1.5" value={54} />
            </div>
            <Link className="mt-3 inline-flex items-center gap-1 text-[12px] font-semibold text-primary" href="/owner/intelligence">
              Open rental market intelligence →
            </Link>
          </Panel>
        </div>
      </div>
    </PortalShell>
  )
}
