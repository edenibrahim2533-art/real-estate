import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Bell,
  Building2,
  CalendarDays,
  CreditCard,
  FileSignature,
  Flag,
  Handshake,
  Home,
  ShieldCheck,
  Users,
  Wallet,
  Wrench,
} from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageBreadcrumbs } from "@/components/ee/page-header"
import { IconBox, Metric, Panel, Pill } from "@/components/ee/ui"
import { etb, notifications } from "@/lib/ee-data"
import { adminLeads, adminOffers } from "@/lib/admin-data"

export const metadata: Metadata = {
  title: "Admin Dashboard | EthioEstate Administration",
  description: "Control center overview: marketplace KPIs, queues and shortcuts to each administration module.",
}

const modules = [
  { label: "Moderation Queue", desc: "Approve, pause or reject new listings.", href: "/admin/moderation", icon: BadgeCheck, meta: "24 pending" },
  { label: "All Listings", desc: "Search and manage every listing on the platform.", href: "/admin/listings", icon: Building2, meta: "12,842 listings" },
  { label: "Identity & Approvals", desc: "KYC, agent and agency verification queue.", href: "/admin/approvals", icon: ShieldCheck, meta: "7 pending" },
  { label: "Leads & CRM", desc: "Platform-wide lead pipeline and agents.", href: "/admin/leads", icon: Flag, meta: "3,946 leads" },
  { label: "Contracts & E-Signatures", desc: "Track sale and lease agreements.", href: "/admin/contracts", icon: FileSignature, meta: "87 active" },
  { label: "Payments & Wallet", desc: "Deposits, holdings and payouts.", href: "/admin/payments", icon: Wallet, meta: etb(18_750_000) + " held" },
  { label: "Rentals & Leases", desc: "Active leases and maintenance requests.", href: "/admin/rentals", icon: Handshake, meta: "126 leases" },
  { label: "Reports & Analytics", desc: "Sales, rental, commission and lead reports.", href: "/admin/reports", icon: BarChart3, meta: "This month" },
]

export default function AdminPage() {
  return (
    <PortalShell portal="admin">
      <PageBreadcrumbs portal="admin" />
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-golddeep">Administration</p>
          <h1 className="mt-1 font-display text-[30px] font-extrabold leading-tight">Welcome back, Admin</h1>
          <p className="mt-1 text-[13px] text-muted">EthioEstate Administration &amp; Transaction Control Center</p>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-line bg-card px-4 py-2.5 shadow-card">
          <CalendarDays className="h-5 w-5 text-golddeep" />
          <div>
            <p className="text-[12.5px] font-bold">Wed, Dec 23, 2026</p>
            <p className="text-[11px] text-muted">ታህሳስ 14, 2019 ዓ.ም</p>
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
        <Metric hint="+6.4% this month" icon={<Home className="h-5 w-5" />} label="Total Properties" value="12,842" />
        <Metric hint="+18.2%" icon={<Users className="h-5 w-5" />} label="Active Leads" tone="gold" value="3,946" />
        <Metric hint="+12.1%" icon={<Handshake className="h-5 w-5" />} label="Offers" value="418" />
        <Metric hint="+24.8%" icon={<CalendarDays className="h-5 w-5" />} label="Reservations" tone="gold" value="126" />
        <Metric hint="+9.4%" icon={<FileSignature className="h-5 w-5" />} label="Active Contracts" value="87" />
        <Metric icon={<Wallet className="h-5 w-5" />} label="Wallet Balance" tone="green" value="ETB 18.75M" />
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {modules.map(({ label, desc, href, icon: Icon, meta }) => (
          <Link
            className="group rounded-2xl border border-line bg-card p-4 shadow-card transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lift"
            href={href}
            key={href}
          >
            <IconBox>
              <Icon className="h-5 w-5" />
            </IconBox>
            <p className="mt-3 font-display text-[15px] font-bold">{label}</p>
            <p className="mt-0.5 text-[12px] leading-5 text-muted">{desc}</p>
            <p className="mt-2 inline-flex items-center gap-1 text-[11.5px] font-semibold text-primary">
              {meta} <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
            </p>
          </Link>
        ))}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Panel
          action={<Link className="text-[12px] font-semibold text-primary" href="/admin/leads">Open CRM →</Link>}
          icon={<Flag className="h-4 w-4 text-primary" />}
          title="Priority Leads"
        >
          <ul className="divide-y divide-line text-[12px]">
            {adminLeads.slice(0, 4).map((lead) => (
              <li className="flex items-center gap-2 py-2.5" key={lead.id}>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{lead.client}</span>
                  <span className="block truncate text-[11px] text-muted">{lead.id} · {lead.property}</span>
                </span>
                <Pill tone={lead.tone}>{lead.stage}</Pill>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel
          action={<Link className="text-[12px] font-semibold text-primary" href="/admin/offers">View all →</Link>}
          bodyClassName="p-0"
          icon={<Handshake className="h-4 w-4 text-primary" />}
          title="Recent Offers & Reservations"
        >
          <ul className="divide-y divide-line text-[12px]">
            {adminOffers.slice(0, 4).map((row) => (
              <li className="flex items-center gap-2 px-4 py-2.5" key={row.ref}>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{row.ref} · {row.title}</span>
                  <span className="block text-[11px] text-muted">{row.area} · {row.client}</span>
                </span>
                <span className="text-[11.5px] font-bold">{row.amount}</span>
                <Pill tone={row.tone}>{row.status}</Pill>
              </li>
            ))}
          </ul>
        </Panel>

        <div className="space-y-5">
          <Panel
            action={<span className="rounded-lg bg-surface px-2 py-1 text-[11px] font-semibold text-muted">This month</span>}
            icon={<BarChart3 className="h-4 w-4 text-primary" />}
            title="Snapshot"
          >
            <ul className="grid grid-cols-2 gap-2 text-[12px]">
              {[
                ["Sales", "ETB 78.4M"],
                ["Rentals", "ETB 12.6M"],
                ["Commission", "ETB 7.8M"],
                ["Leads", "3,946"],
              ].map(([label, value]) => (
                <li className="rounded-xl border border-line bg-surface/60 px-3 py-2" key={label}>
                  <p className="text-[11px] text-muted">{label}</p>
                  <p className="font-display text-[14px] font-extrabold">{value}</p>
                </li>
              ))}
            </ul>
            <Link className="mt-3 inline-flex h-10 w-full items-center justify-center rounded-xl bg-primary text-[12.5px] font-bold text-cream" href="/admin/reports">
              Open reports
            </Link>
          </Panel>

          <Panel
            action={<Link className="text-[12px] font-semibold text-primary" href="/admin/notifications">View all →</Link>}
            icon={<Bell className="h-4 w-4 text-primary" />}
            title="Recent Notifications"
          >
            <ul className="space-y-2.5">
              {notifications.slice(0, 3).map((item) => (
                <li className="flex gap-2.5" key={item.title}>
                  <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-oksoft text-ok">
                    <Bell className="h-3.5 w-3.5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[12px] font-bold">{item.title}</span>
                    <span className="block text-[11px] leading-4 text-muted">{item.time}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        <Link className="flex items-center gap-3 rounded-2xl border border-line bg-card p-4 shadow-card transition hover:border-primary/40" href="/admin/maintenance">
          <IconBox><Wrench className="h-5 w-5" /></IconBox>
          <span className="min-w-0 flex-1">
            <span className="block font-display text-[14px] font-bold">Maintenance desk</span>
            <span className="block text-[11.5px] text-muted">4 open tenant tickets</span>
          </span>
          <ArrowRight className="h-4 w-4 text-primary" />
        </Link>
        <Link className="flex items-center gap-3 rounded-2xl border border-line bg-card p-4 shadow-card transition hover:border-primary/40" href="/admin/subscriptions">
          <IconBox><CreditCard className="h-5 w-5" /></IconBox>
          <span className="min-w-0 flex-1">
            <span className="block font-display text-[14px] font-bold">Subscriptions &amp; plans</span>
            <span className="block text-[11.5px] text-muted">604 agency &amp; agent subscribers</span>
          </span>
          <ArrowRight className="h-4 w-4 text-primary" />
        </Link>
        <Link className="flex items-center gap-3 rounded-2xl border border-line bg-card p-4 shadow-card transition hover:border-primary/40" href="/admin/security">
          <IconBox><ShieldCheck className="h-5 w-5" /></IconBox>
          <span className="min-w-0 flex-1">
            <span className="block font-display text-[14px] font-bold">Security &amp; roles</span>
            <span className="block text-[11.5px] text-muted">35 users · 7 roles · MFA active</span>
          </span>
          <ArrowRight className="h-4 w-4 text-primary" />
        </Link>
      </div>
    </PortalShell>
  )
}
