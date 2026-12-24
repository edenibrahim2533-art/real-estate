import type { Metadata } from "next"
import Link from "next/link"
import { KeyRound, MessageSquare, Plus } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader, RouteTabs } from "@/components/ee/page-header"
import { Metric, Panel, Pill } from "@/components/ee/ui"
import { etb } from "@/lib/ee-data"
import { agentLeases } from "@/lib/agent-data"

export const metadata: Metadata = {
  title: "Leases & Rentals | EthioEstate Agent Workspace",
  description: "Create and manage tenant leases, renewals and maintenance for rental properties.",
}

const tabs = [
  { label: "Finance Overview", href: "/agent/finance" },
  { label: "Commissions", href: "/agent/finance/commissions" },
  { label: "Referrals", href: "/agent/finance/referrals" },
  { label: "Reservations & Wallet", href: "/agent/finance/reservations" },
  { label: "Leases & Rentals", href: "/agent/finance/leases" },
  { label: "Payment Schedules", href: "/agent/finance/payments" },
]

export default function AgentLeasesPage() {
  return (
    <PortalShell portal="agent">
      <PageHeader
        actions={
          <button className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-[13px] font-bold text-cream" type="button">
            <Plus className="h-4 w-4" /> Create lease
          </button>
        }
        description="Leases you manage on behalf of owners: tenants, rent terms, renewal dates and the way to maintenance."
        portal="agent"
        title="Lease & Rental Management"
      />
      <RouteTabs tabs={tabs} />

      <div className="grid gap-3 sm:grid-cols-3">
        <Metric icon={<KeyRound className="h-5 w-5" />} label="Active leases" value="12" />
        <Metric label="Expiring soon" tone="gold" value="3" />
        <Metric label="Renewals in progress" tone="green" value="2" />
      </div>

      <Panel
        className="mt-5"
        action={
          <div className="flex flex-wrap gap-2">
            <button className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-[12px] font-semibold hover:border-primary/40" type="button">
              Manage tenants
            </button>
            <Link className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-[12px] font-semibold hover:border-primary/40" href="/agent/messages">
              <MessageSquare className="h-3.5 w-3.5" /> Tenant messages
            </Link>
          </div>
        }
        bodyClassName="p-0"
        title={`Leases (${agentLeases.length})`}
      >
        <ul className="divide-y divide-line">
          {agentLeases.map((lease) => (
            <li className="flex flex-wrap items-center gap-4 p-4" key={lease.id}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt="" className="h-14 w-20 rounded-lg object-cover" src={lease.image} />
              <div className="min-w-[200px] flex-1">
                <p className="text-[13px] font-bold">{lease.id}</p>
                <p className="text-[11.5px] text-muted">{lease.location}</p>
                <p className="text-[12px] font-semibold text-primary">{lease.rent}</p>
                <p className="text-[11px] text-muted">{lease.due}</p>
              </div>
              <Pill tone={lease.status === "Active" ? "green" : "gold"}>{lease.status}</Pill>
              <button className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-[12px] font-semibold hover:border-primary/40" type="button">
                Manage lease
              </button>
            </li>
          ))}
        </ul>
      </Panel>

      <p className="mt-4 text-[12px] text-muted">
        Monthly rent totals <span className="font-semibold text-foreground">{etb(250_000)}</span> across active leases. Next collection
        schedule is on the <Link className="font-semibold text-primary underline" href="/agent/finance/payments">Payment Schedules</Link> page.
      </p>
    </PortalShell>
  )
}
