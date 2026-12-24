import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Building2,
  Crown,
  Eye,
  Flag,
  MessageSquare,
  Rocket,
  Sparkles,
  Star,
  Users,
} from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageBreadcrumbs } from "@/components/ee/page-header"
import { Card, IconBox, Metric, Panel, Pill } from "@/components/ee/ui"
import { IMG, etb } from "@/lib/ee-data"

export const metadata: Metadata = {
  title: "Agency Dashboard | EthioEstate Agency Workspace",
  description: "Overview of your agency: plan, boosts, lead credits, team, client conversations and performance.",
}

const modules = [
  { label: "Plans & Billing", desc: "Subscription tier, usage limits and invoices.", href: "/agency/plans", icon: Crown, meta: "Professional · renews Mar 31" },
  { label: "Property Boosts", desc: "Promote listings with featured placements.", href: "/agency/boosts", icon: Rocket, meta: "1 active boost" },
  { label: "Lead Credits", desc: "Balance, usage and credit top-ups.", href: "/agency/credits", icon: Star, meta: "350 of 500 left" },
  { label: "Agents & Brokers", desc: "Team roster, roles and performance.", href: "/agency/agents", icon: Users, meta: "8 agents" },
  { label: "Leads & CRM", desc: "Client pipeline and masked conversations.", href: "/agency/leads", icon: Flag, meta: "24 open leads" },
  { label: "Reports & Analytics", desc: "Leads, conversions and top properties.", href: "/agency/reports", icon: BarChart3, meta: "+40% conversions" },
]

const teamSnapshot = [
  { name: "Mekdes Tesfaye", role: "Senior Agent", listings: 9, avatar: IMG.avatarAgent, status: "Active" },
  { name: "Bereket Tadesse", role: "Buyer Agent", listings: 6, avatar: IMG.avatarCustomer, status: "Active" },
  { name: "Meri Solomon", role: "Rental Specialist", listings: 5, avatar: IMG.avatarAgent, status: "On leave" },
]

export default function AgencyPage() {
  return (
    <PortalShell portal="agency">
      <PageBreadcrumbs portal="agency" />
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-golddeep">Agency Workspace</p>
          <h1 className="mt-1 font-display text-[28px] font-extrabold leading-tight">Abyssinia Realty</h1>
          <p className="mt-1 text-[13px] text-muted">
            Monetization, team, clients and insights each have a dedicated page in the sidebar.
          </p>
        </div>
        <Link
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-[13px] font-bold text-cream transition hover:bg-deep"
          href="/agency/plans"
        >
          <Crown className="h-4 w-4" /> Manage plan
        </Link>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric hint="+24%" icon={<Users className="h-5 w-5" />} label="Total Leads" value="342" />
        <Metric icon={<BadgeCheck className="h-5 w-5" />} label="Active Listings" tone="gold" value="28" />
        <Metric hint="+62%" icon={<Eye className="h-5 w-5" />} label="Total Views" value="18,460" />
        <Metric hint="+37%" icon={<MessageSquare className="h-5 w-5" />} label="Inquiries" tone="gold" value="114" />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-2">
          <div className="grid gap-3 sm:grid-cols-2">
            {modules.map(({ label, desc, href, icon: Icon, meta }) => (
              <Link
                className="group flex gap-3 rounded-2xl border border-line bg-card p-4 shadow-card transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lift"
                href={href}
                key={href}
              >
                <IconBox>
                  <Icon className="h-5 w-5" />
                </IconBox>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-[15px] font-bold">{label}</p>
                  <p className="mt-0.5 text-[12px] leading-5 text-muted">{desc}</p>
                  <p className="mt-2 inline-flex items-center gap-1 text-[11.5px] font-semibold text-primary">
                    {meta} <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                  </p>
                </div>
              </Link>
            ))}
          </div>

          <Panel
            bodyClassName="p-0"
            title="Top Performing Properties"
            action={<Link className="text-[12px] font-semibold text-primary" href="/agency/properties">All listings →</Link>}
          >
            <ul className="divide-y divide-line">
              {[
                { title: "3 Bedroom Apartment – Bole", price: etb(18_500_000), views: 2840, inquiries: 42, image: IMG.apartment },
                { title: "Luxury Villa – Gelan", price: etb(45_000_000), views: 1960, inquiries: 28, image: IMG.villa },
                { title: "Office Space – Kazanchis", price: etb(28_000_000), views: 1420, inquiries: 19, image: IMG.office },
              ].map((property) => (
                <li className="flex items-center gap-3 px-4 py-3" key={property.title}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img alt="" className="h-12 w-16 rounded-lg object-cover" src={property.image} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-bold">{property.title}</p>
                    <p className="text-[11.5px] font-semibold text-primary">{property.price}</p>
                  </div>
                  <div className="text-right text-[10.5px] text-muted">
                    <p>{property.views.toLocaleString("en-US")} views</p>
                    <p>{property.inquiries} inquiries</p>
                  </div>
                </li>
              ))}
            </ul>
          </Panel>
        </div>

        <div className="space-y-5">
          <Panel action={<Link className="text-[12px] font-semibold text-primary" href="/agency/agents">Team →</Link>} title="Agents & Brokers">
            <ul className="space-y-3">
              {teamSnapshot.map((agent) => (
                <li className="flex items-center gap-3" key={agent.name}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img alt={agent.name} className="h-10 w-10 rounded-full object-cover" src={agent.avatar} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-bold">{agent.name}</p>
                    <p className="truncate text-[11px] text-muted">{agent.role} · {agent.listings} listings</p>
                  </div>
                  <Pill tone={agent.status === "Active" ? "green" : "gold"}>{agent.status}</Pill>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel action={<Link className="text-[12px] font-semibold text-primary" href="/agency/reviews">All reviews →</Link>} title="Reviews & Ratings">
            <p className="font-display text-[30px] font-extrabold leading-none">4.8<span className="text-[14px] text-muted">/5</span></p>
            <p className="text-[11px] text-muted">(216 reviews)</p>
            <p className="mt-1 flex gap-0.5 text-gold">
              {Array.from({ length: 5 }).map((_, index) => (
                <Star className="h-3.5 w-3.5 fill-gold" key={index} />
              ))}
            </p>
          </Panel>

          <Card className="border-gold/40 bg-goldsoft/60 p-4">
            <div className="flex items-center gap-3">
              <IconBox className="h-11 w-11" tone="gold"><Crown className="h-5 w-5" /></IconBox>
              <div>
                <p className="font-display text-[15px] font-extrabold">SuperAgent Status</p>
                <p className="text-[11.5px] text-muted">Stand out, get more leads and higher trust.</p>
              </div>
            </div>
            <Link
              className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-gold text-[12.5px] font-bold text-deep"
              href="/agency/cotour"
            >
              <Sparkles className="h-4 w-4" /> Open live co-touring
            </Link>
          </Card>

          <Card className="flex items-center gap-3 p-4">
            <Building2 className="h-5 w-5 shrink-0 text-primary" />
            <p className="min-w-0 flex-1 text-[12px] leading-5 text-muted">
              Your public agency profile is visible at{" "}
              <Link className="font-semibold text-primary underline" href="/agencies/abyssinia-realty">
                /agencies/abyssinia-realty
              </Link>
              .
            </p>
          </Card>
        </div>
      </div>
    </PortalShell>
  )
}
