import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  CalendarDays,
  CreditCard,
  FileText,
  MapPin,
  MessageSquare,
  TrendingUp,
  Wrench,
} from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageBreadcrumbs } from "@/components/ee/page-header"
import { Card, IconBox, Metric, Panel, Pill, Progress } from "@/components/ee/ui"
import { etb } from "@/lib/ee-data"
import { tenantLease, tenantPayments, tenantRequests } from "@/lib/tenant-data"

export const metadata: Metadata = {
  title: "Tenant Dashboard | EthioEstate Tenant Portal",
  description: "Overview of your lease, rent payments, maintenance requests and landlord messages.",
}

const modules = [
  { label: "My Lease", desc: "Property, terms, documents and renewal options.", href: "/tenant/lease", icon: FileText, meta: `Lease #${tenantLease.id}` },
  { label: "Rent Payments", desc: "Pay rent, view due dates and download receipts.", href: "/tenant/payments", icon: CreditCard, meta: `Next due ${tenantLease.nextPayment}` },
  { label: "Maintenance Requests", desc: "Track open repairs and past requests.", href: "/tenant/maintenance", icon: Wrench, meta: `${tenantRequests.length} requests` },
  { label: "Messages & Landlord", desc: "Message your landlord and property manager.", href: "/tenant/messages", icon: MessageSquare, meta: `Landlord ${tenantLease.landlordResponse}` },
  { label: "Market Intelligence", desc: "Rent trends and comparables in your area.", href: "/tenant/market-intelligence", icon: TrendingUp, meta: "Bole rent trends" },
]

export default function TenantPortalPage() {
  const nextPayment = tenantPayments.find((payment) => payment.status !== "Paid")
  const openRequest = tenantRequests.find((request) => request.status === "In Progress")

  return (
    <PortalShell portal="tenant">
      <PageBreadcrumbs portal="tenant" />
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-golddeep">Tenant portal</p>
          <h1 className="mt-1 font-display text-[28px] font-extrabold leading-tight">Welcome back, Selam</h1>
          <p className="mt-1 text-[13px] text-muted">
            {tenantLease.unit} · Lease #{tenantLease.id} · {tenantLease.period}
          </p>
        </div>
        <Link
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-[13px] font-bold text-cream"
          href="/tenant/payments"
        >
          <CreditCard className="h-4 w-4" /> Pay rent
        </Link>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={<FileText className="h-5 w-5" />} label="Monthly rent" value={etb(tenantLease.monthlyRent)} />
        <Metric icon={<CalendarDays className="h-5 w-5" />} label="Next payment" tone="gold" value={tenantLease.nextPayment} />
        <Metric icon={<Wrench className="h-5 w-5" />} label="Open requests" tone="red" value={tenantRequests.filter((r) => r.status === "In Progress").length} />
        <Metric icon={<TrendingUp className="h-5 w-5" />} label="Lease remaining" tone="green" value={`${tenantLease.daysRemaining} days`} />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          <Panel
            action={<Link className="text-[12px] font-semibold text-primary" href="/tenant/lease">Lease details →</Link>}
            icon={<FileText className="h-4 w-4 text-primary" />}
            title="My Rental Property"
          >
            <div className="flex flex-wrap gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt={tenantLease.propertyTitle} className="h-32 w-48 rounded-xl object-cover" src={tenantLease.image} />
              <div className="min-w-[220px] flex-1">
                <p className="font-display text-[18px] font-extrabold">{tenantLease.propertyTitle}</p>
                <p className="mt-1 flex items-center gap-1.5 text-[12.5px] text-muted">
                  <MapPin className="h-3.5 w-3.5" /> {tenantLease.location}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Pill tone="green">Lease active</Pill>
                  <Pill tone="grey">Deposit: {etb(tenantLease.deposit)}</Pill>
                  <Pill tone="gold">Next payment: {tenantLease.nextPayment}</Pill>
                </div>
              </div>
            </div>
            <div className="mt-4">
              <p className="flex items-center justify-between text-[11.5px] font-semibold text-muted">
                <span>Lease term progress</span>
                <span>{tenantLease.termProgress}% · ends May 31, 2027</span>
              </p>
              <Progress className="mt-2" value={tenantLease.termProgress} />
            </div>
          </Panel>

          <Panel action={<Link className="text-[12px] font-semibold text-primary" href="/tenant/maintenance">All requests →</Link>} title="Maintenance Snapshot">
            <ul className="space-y-2.5">
              {tenantRequests.slice(0, 2).map((request) => (
                <li className="flex items-center gap-3 rounded-xl border border-line p-2.5" key={request.id}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img alt="" className="h-12 w-12 rounded-lg object-cover" src={request.image} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[12.5px] font-bold">{request.title}</span>
                    <span className="block text-[11px] text-muted">{request.code} · {request.status}</span>
                  </span>
                  <Link className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-[12px] font-semibold" href={`/tenant/maintenance/${request.id}`}>
                    View
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>
        </div>

        <div className="space-y-5">
          <Panel
            action={<Link className="text-[12px] font-semibold text-primary" href="/tenant/payments">Payments →</Link>}
            icon={<CreditCard className="h-4 w-4 text-primary" />}
            title="Next Rent Payment"
          >
            {nextPayment && (
              <>
                <p className="text-[11.5px] text-muted">{nextPayment.period} · due {nextPayment.due}</p>
                <p className="mt-1 font-display text-[26px] font-extrabold">{etb(nextPayment.amount)}</p>
                <Pill className="mt-2" tone={nextPayment.tone}>{nextPayment.status}</Pill>
                <Link
                  className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-[13px] font-bold text-cream"
                  href="/tenant/payments"
                >
                  Pay {etb(nextPayment.amount)} with Telebirr
                </Link>
              </>
            )}
          </Panel>

          <div className="grid gap-3">
            {modules.map(({ label, desc, href, icon: Icon, meta }) => (
              <Link
                className="group flex items-center gap-3 rounded-2xl border border-line bg-card p-4 shadow-card transition hover:-translate-y-0.5 hover:border-primary/40"
                href={href}
                key={href}
              >
                <IconBox>
                  <Icon className="h-5 w-5" />
                </IconBox>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-[14px] font-bold">{label}</span>
                  <span className="block text-[11.5px] text-muted">{desc}</span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-primary transition group-hover:translate-x-0.5" />
              </Link>
            ))}
          </div>

          {openRequest && (
            <Card className="flex items-center gap-3 border-gold/40 bg-goldsoft/70 p-4">
              <Wrench className="h-5 w-5 shrink-0 text-golddeep" />
              <p className="min-w-0 flex-1 text-[12px] leading-5">
                <span className="block font-bold">{openRequest.title} · in progress</span>
                <span className="text-muted">{openRequest.assignee}</span>
              </p>
              <Link className="inline-flex h-9 shrink-0 items-center rounded-lg bg-card px-3 text-[12px] font-semibold" href={`/tenant/maintenance/${openRequest.id}`}>
                Track
              </Link>
            </Card>
          )}

          <p className="text-[11.5px] text-muted">
            <span className="font-semibold">Meta:</span> module shortcuts above replace the old anchor links. Rental tools also live in the{" "}
            <Link className="font-semibold text-primary underline" href="/mobile/tenant">mobile tenant experience</Link>.
          </p>
        </div>
      </div>
    </PortalShell>
  )
}
