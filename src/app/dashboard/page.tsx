import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Crown,
  Handshake,
  Home,
  LayoutDashboard,
  ShieldCheck,
  Users,
  Wallet,
  Wrench,
} from "lucide-react"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"

export const metadata: Metadata = {
  title: "Choose your EthioEstate workspace",
  description:
    "Open the right EthioEstate workspace — customer, property owner, agent, agency, tenant or marketplace administration.",
}

const workspaces = [
  {
    title: "Customer",
    desc: "Favorites, viewings, negotiations, reservations and transactions.",
    href: "/customer",
    icon: Home,
    tone: "bg-brandsoft text-primary",
    tag: "Buyers & tenants",
  },
  {
    title: "Property Owner",
    desc: "Listings, listing health, verification, finance, rentals and market intelligence.",
    href: "/owner",
    icon: Building2,
    tone: "bg-goldsoft text-golddeep",
    tag: "Owners",
  },
  {
    title: "Agent",
    desc: "Hybrid agent operations, dispatch, referrals, commissions and reservations.",
    href: "/agent",
    icon: Handshake,
    tone: "bg-brandsoft text-primary",
    tag: "Agents",
  },
  {
    title: "Agency",
    desc: "Subscriptions, boosts, lead credits, masked client chat and performance reports.",
    href: "/agency",
    icon: Crown,
    tone: "bg-goldsoft text-golddeep",
    tag: "Agencies",
  },
  {
    title: "Tenant",
    desc: "Lease details, rent payments, maintenance requests and landlord chat.",
    href: "/tenant",
    icon: Wallet,
    tone: "bg-brandsoft text-primary",
    tag: "Tenants",
  },
  {
    title: "Administration",
    desc: "Property moderation, CRM pipeline, payments, contracts and compliance.",
    href: "/admin",
    icon: ShieldCheck,
    tone: "bg-surface text-foreground",
    tag: "EthioEstate staff",
  },
]

export default function DashboardPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:px-8">
        <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-golddeep">Workspaces</p>
        <h1 className="mt-2 font-display text-[34px] font-extrabold leading-tight sm:text-[40px]">
          Choose your EthioEstate workspace
        </h1>
        <p className="mt-3 max-w-2xl text-[14px] leading-7 text-muted">
          Every role has a dedicated workspace built around what they do — from listing and moderation to reservations,
          rentals and market intelligence.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-4 rounded-2xl border border-primary/30 bg-brandsoft/60 p-5">
          <div className="min-w-0 flex-1">
            <p className="font-display text-[15px] font-bold text-foreground">Live workspace dashboard</p>
            <p className="text-[12.5px] leading-6 text-muted">
              Manage your listings, moderation queue, KYC reviews, inquiries, viewings and projects against the live
              API.
            </p>
          </div>
          <Link
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream transition hover:bg-deep"
            href="/dashboard/workspace"
          >
            Open dashboard <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {workspaces.map(({ title, desc, href, icon: Icon, tone, tag }) => (
            <Link
              className="group flex flex-col rounded-2xl border border-line bg-white p-5 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift"
              href={href}
              key={title}
            >
              <span className={`grid h-11 w-11 place-items-center rounded-xl ${tone}`}>
                <Icon className="h-5 w-5" />
              </span>
              <p className="mt-4 text-[11px] font-bold uppercase tracking-wide text-muted">{tag}</p>
              <h2 className="mt-1 font-display text-[19px] font-extrabold text-foreground">{title}</h2>
              <p className="mt-1.5 flex-1 text-[13px] leading-6 text-muted">{desc}</p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-bold text-primary">
                Open workspace <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-white p-5 shadow-card">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-brandsoft text-primary">
            <LayoutDashboard className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-[15px] font-bold">Need the marketplace screens?</p>
            <p className="text-[12.5px] text-muted">
              Browse listings on the map, open a property or explore off-plan projects.
            </p>
          </div>
          <Link className="inline-flex h-10 items-center gap-2 rounded-xl border border-line px-4 text-[12.5px] font-semibold" href="/search">
            <Users className="h-4 w-4" /> Search properties
          </Link>
          <Link className="inline-flex h-10 items-center gap-2 rounded-xl border border-line px-4 text-[12.5px] font-semibold" href="/mobile">
            <BadgeCheck className="h-4 w-4" /> Mobile app screens
          </Link>
          <Link className="inline-flex h-10 items-center gap-2 rounded-xl border border-line px-4 text-[12.5px] font-semibold" href="/projects">
            <Wrench className="h-4 w-4" /> Off-plan projects
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
