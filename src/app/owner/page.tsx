import type { Metadata } from "next"
import Link from "next/link"
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Building2,
  Check,
  ChevronRight,
  ClipboardList,
  FileText,
  KeyRound,
  Plus,
  ShieldCheck,
  Users,
  Wallet,
  Wrench,
} from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageBreadcrumbs } from "@/components/ee/page-header"
import { Avatar, Donut, IconBox, Metric, Panel, Pill, Progress } from "@/components/ee/ui"
import { IMG, etb } from "@/lib/ee-data"
import { ownerAgents, ownerProperties, ownerVerification } from "@/lib/owner-data"

export const metadata: Metadata = {
  title: "Owner Dashboard | EthioEstate",
  description: "Overview of your portfolio, listing health, agents and verification progress.",
}

const quickActions = [
  { label: "Add Property", href: "/owner/add-property", icon: ClipboardList },
  { label: "Manage Listings", href: "/owner/properties", icon: Building2 },
  { label: "Invite Agent", href: "/owner/agents", icon: Users },
  { label: "Finance Hub", href: "/owner/finance", icon: Wallet },
]

export default function OwnerDashboardPage() {
  const published = ownerProperties.filter((p) => p.status === "Published")
  const pending = ownerProperties.filter((p) => p.status === "Pending Review" || p.status === "Action Required")
  const preview = ownerProperties.slice(0, 3)
  const duplicate = ownerProperties.find((p) => p.duplicateOf)

  return (
    <PortalShell portal="owner">
      <PageBreadcrumbs portal="owner" />
      <section className="relative mb-5 mt-3 overflow-hidden rounded-2xl border border-line bg-card shadow-card">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt="" className="absolute inset-0 h-full w-full object-cover" src={IMG.hero} />
        <div className="absolute inset-0 bg-gradient-to-r from-card via-card/92 to-card/40" />
        <div className="relative flex flex-wrap items-end justify-between gap-4 p-5 lg:p-6">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-golddeep">Owner Dashboard</p>
            <h1 className="mt-1.5 font-display text-[30px] font-extrabold leading-tight text-foreground sm:text-[34px]">
              Welcome back, Abebe
            </h1>
            <p className="mt-1.5 text-[13px] text-muted">
              Your portfolio at a glance. Each module now lives on its own page from the sidebar.
            </p>
          </div>
          <Link
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-[13px] font-bold text-cream shadow-pill transition hover:bg-deep"
            href="/owner/add-property"
          >
            <Plus className="h-4 w-4" /> Add Property
          </Link>
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <Metric icon={<Building2 className="h-5 w-5" />} label="Total Properties" tone="gold" value={ownerProperties.length} />
        <Metric icon={<Check className="h-5 w-5" />} label="Published" tone="green" value={published.length} />
        <Metric icon={<ClipboardList className="h-5 w-5" />} label="Pending Review" tone="gold" value={pending.length} />
        <Metric icon={<AlertTriangle className="h-5 w-5" />} label="Action Required" tone="red" value={ownerProperties.filter((p) => p.status === "Action Required").length} />
        <Metric icon={<Users className="h-5 w-5" />} label="My Agents" tone="green" value={ownerAgents.length} />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Panel
          title="Verification & Compliance"
          icon={<BadgeCheck className="h-4 w-4 text-primary" />}
          action={<Link className="text-[12px] font-semibold text-primary" href="/owner/verification">Open KYC →</Link>}
        >
          <ul className="space-y-4">
            {ownerVerification.slice(0, 2).map((item) => (
              <li key={item.label}>
                <div className="flex items-center gap-3">
                  <IconBox tone={item.tone}>{item.tone === "green" ? <ShieldCheck className="h-4 w-4" /> : <FileText className="h-4 w-4" />}</IconBox>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-bold">{item.label}</p>
                    <p className="text-[11.5px] text-muted">{item.detail}</p>
                  </div>
                  <Pill tone={item.tone}>{item.status}</Pill>
                </div>
                <Progress className="mt-2.5" tone={item.tone === "gold" ? "#d6a441" : "#1f7a4d"} value={item.progress} />
              </li>
            ))}
          </ul>
        </Panel>

        <Panel
          title="Listing Health & Freshness"
          icon={<Wrench className="h-4 w-4 text-primary" />}
          action={<Link className="text-[12px] font-semibold text-primary" href="/owner/properties">Manage →</Link>}
        >
          <div className="flex items-center gap-5">
            <Donut ariaLabel="86 percent healthy listings" value={86}>
              <span>
                <span className="block font-display text-[19px] font-extrabold text-foreground">86%</span>
                <span className="block text-[10px] text-muted">Healthy Listings</span>
              </span>
            </Donut>
            <ul className="flex-1 space-y-2 text-[12.5px]">
              <li className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-ok" /> Fresh (≤ 14 days)
                <span className="ml-auto font-bold">3</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-gold" /> Due for Update (15 – 30 days)
                <span className="ml-auto font-bold">2</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-danger" /> Expired (&gt; 30 days)
                <span className="ml-auto font-bold">1</span>
              </li>
            </ul>
          </div>
        </Panel>

        <Panel title="Quick Actions" icon={<KeyRound className="h-4 w-4 text-primary" />}>
          <ul className="grid grid-cols-2 gap-3">
            {quickActions.map(({ label, href, icon: Icon }) => (
              <li key={label}>
                <Link
                  className="flex flex-col items-center gap-2 rounded-xl border border-line bg-surface/50 px-3 py-4 text-center text-[12px] font-semibold text-foreground/85 transition hover:border-primary/40 hover:bg-brandsoft"
                  href={href}
                >
                  <Icon className="h-5 w-5 text-golddeep" />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel
        className="mt-5"
        title="Portfolio Snapshot"
        icon={<Building2 className="h-4 w-4 text-primary" />}
        action={<Link className="text-[12px] font-semibold text-primary" href="/owner/properties">All {ownerProperties.length} properties →</Link>}
        bodyClassName="p-0"
      >
        <ul className="divide-y divide-line">
          {preview.map((row) => (
            <li className="grid gap-4 p-4 lg:grid-cols-[minmax(0,1.6fr)_auto_minmax(0,1fr)_auto] lg:items-center" key={row.id}>
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img alt={row.title} className="h-16 w-20 rounded-xl object-cover" src={row.image} />
                <div className="min-w-0">
                  <p className="truncate text-[13.5px] font-bold text-foreground">{row.title}</p>
                  <p className="text-[11.5px] text-muted">{row.location}</p>
                  <p className="text-[11px] text-muted/80">ID: {row.id}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 whitespace-nowrap">
                <Pill tone={row.listingType === "Sale" ? "green" : "gold"}>{row.listingType}</Pill>
                <span className="text-[13px] font-bold text-foreground">{row.price}</span>
              </div>
              <div>
                <p className="text-[12px] font-semibold text-foreground/85">{row.freshness}</p>
                <p className="text-[11.5px] text-muted">{row.next}</p>
                <Progress className="mt-1.5" tone={row.tone === "red" ? "#c0392b" : row.tone === "gold" ? "#d6a441" : "#1f7a4d"} value={row.progress} />
              </div>
              <Link
                aria-label={`Open ${row.title}`}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-[12px] font-semibold text-foreground/80 hover:border-primary/40 hover:text-primary"
                href={`/owner/properties/${row.id}`}
              >
                Manage <ChevronRight className="h-4 w-4" />
              </Link>
            </li>
          ))}
        </ul>
      </Panel>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { label: "Market Intelligence", desc: "Pricing, yield and demand analytics.", href: "/owner/intelligence", icon: BarChart3 },
            { label: "Finance & Rentals", desc: "Offers, payments, payouts and leases.", href: "/owner/finance", icon: Wallet },
            { label: "Security & Backup", desc: "MFA, backups and login activity.", href: "/owner/security", icon: ShieldCheck },
          ].map(({ label, desc, href, icon: Icon }) => (
            <Link
              className="group rounded-2xl border border-line bg-card p-4 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift"
              href={href}
              key={label}
            >
              <IconBox>
                <Icon className="h-5 w-5" />
              </IconBox>
              <p className="mt-3 font-display text-[15px] font-bold">{label}</p>
              <p className="mt-1 text-[12px] leading-5 text-muted">{desc}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-[12px] font-bold text-primary">
                Open page <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>

        <Panel title="My Agents" icon={<Users className="h-4 w-4 text-primary" />} action={<Link className="text-[12px] font-semibold text-primary" href="/owner/agents">Manage →</Link>}>
          <ul className="space-y-3">
            {ownerAgents.map((agent) => (
              <li className="flex items-center gap-3" key={agent.name}>
                <Avatar alt={agent.name} size={40} src={agent.avatar} ring={false} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-bold">{agent.name}</p>
                  <p className="truncate text-[11.5px] text-muted">
                    {agent.role} · {agent.listings} listings
                  </p>
                </div>
                <Pill tone={agent.status === "Active" ? "green" : "gold"}>{agent.status}</Pill>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      {duplicate && (
        <div className="mt-5 flex flex-wrap items-center gap-4 rounded-2xl border border-danger/25 bg-dangersoft p-4">
          <AlertTriangle className="h-6 w-6 shrink-0 text-danger" />
          <div className="min-w-0 flex-1">
            <p className="font-display text-[15px] font-bold text-danger">Possible Duplicate Listing Detected</p>
            <p className="text-[12.5px] text-foreground/80">
              This property ({duplicate.id}) may be a duplicate of {duplicate.duplicateOf} (similar title, location, price and photos).
            </p>
          </div>
          <Link
            className="inline-flex h-10 items-center rounded-xl bg-danger px-4 text-[12.5px] font-bold text-white"
            href={`/owner/properties/${duplicate.id}`}
          >
            Review &amp; Resolve
          </Link>
          <Link className="text-[12.5px] font-semibold text-danger underline" href="/owner/approvals">
            Open approvals page
          </Link>
        </div>
      )}
    </PortalShell>
  )
}
