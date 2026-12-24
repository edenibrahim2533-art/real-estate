import type { Metadata } from "next"
import Link from "next/link"
import {
  BadgeCheck,
  BarChart3,
  CalendarDays,
  Calculator,
  Check,
  ClipboardList,
  Heart,
  Home,
  MapPin,
  MessageSquare,
  Ruler,
  Scale,
  TrendingUp,
  Users,
  Wrench,
} from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PriceTrendChart } from "@/components/ee/charts"
import { Avatar, Card, Donut, IconBox, Panel, Pill } from "@/components/ee/ui"
import { IMG, etb, priceSeries, tenants } from "@/lib/ee-data"

export const metadata: Metadata = {
  title: "Intelligence & Tenant Management | EthioEstate Owner Portal",
  description: "Property valuation, market insights, rental performance and tenant management.",
}

const comparables = [
  { title: "3 Bedroom Apartment", area: 138, price: 19_800_000, perSqm: "ETB 143,478 / m²", change: "+2.3%", image: IMG.apartment },
  { title: "3 Bedroom Apartment", area: 135, price: 18_900_000, perSqm: "ETB 140,000 / m²", change: "+0.9%", image: IMG.townhouse },
  { title: "3 Bedroom Apartment", area: 140, price: 20_500_000, perSqm: "ETB 146,429 / m²", change: "+5.1%", image: IMG.villa },
]

const insights = [
  ["Average Price (Bole)", "ETB 139,000 / m²", "neutral"],
  ["Price Trend (12M)", "+9.8%", "up"],
  ["Average Rent", "ETB 92,000 / month", "neutral"],
  ["Average Yield", "5.6%", "neutral"],
  ["Demand Level", "High", "good"],
  ["Supply Level", "Moderate", "warn"],
] as const

const tenantList = [
  { name: "Mekdes Tadesse", unit: "Unit A-101 · 3 Bedroom", status: "Active", active: true, avatar: IMG.avatarAgent },
  { name: "Daniel Asrat", unit: "Unit A-102 · 2 Bedroom", status: "Active", active: false, avatar: IMG.avatarCustomer },
  { name: "Saron Bekele", unit: "Unit B-201 · 3 Bedroom", status: "Active", active: false, avatar: IMG.avatarAgent },
  { name: "Yonas Alemu", unit: "Unit B-202 · 1 Bedroom", status: "Expiring", active: false, avatar: IMG.avatarCustomer },
]

const requestSteps = [
  { label: "Submitted", time: "Dec 20, 10:24", state: "done" },
  { label: "Acknowledged", time: "Dec 20, 11:05", state: "done" },
  { label: "In Progress", time: "Dec 21, 09:30", state: "active" },
  { label: "Resolved", time: "—", state: "todo" },
]

export default function OwnerIntelligencePage() {
  return (
    <PortalShell active="Intelligence & Analytics" portal="owner">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[28px] font-extrabold leading-tight">Intelligence &amp; Tenant Management</h1>
          <p className="mt-1 text-[13px] text-muted">
            Property valuation, market insights, rental performance and tenant operations in one place.
          </p>
        </div>
        <nav aria-label="Intelligence sections" className="flex flex-wrap gap-1.5 rounded-2xl border border-line bg-card p-1.5 shadow-card">
          {[
            ["Overview", "#valuation"],
            ["Valuation", "#valuation"],
            ["Analytics", "#analytics"],
            ["Tenants", "#tenants"],
            ["Maintenance", "#maintenance"],
            ["Reports", "#analytics"],
          ].map(([label, href], index) => (
            <Link
              className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-[12px] font-semibold ${
                index === 0 ? "bg-primary text-cream" : "text-foreground/75 hover:bg-surface"
              }`}
              href={href}
              key={label}
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <Card className="flex flex-wrap gap-5 p-4" id="valuation">
          <div className="relative w-full overflow-hidden rounded-2xl sm:w-[230px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt="3 Bedroom Apartment in Bole" className="h-full min-h-[170px] w-full object-cover" src={IMG.apartment} />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-forest/90 to-transparent p-3 text-cream">
              <p className="text-[13px] font-bold">3 Bedroom Apartment</p>
              <p className="flex items-center gap-1 text-[11.5px] text-cream/80">
                <MapPin className="h-3.5 w-3.5" /> Bole, Addis Ababa
              </p>
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[12px] font-semibold uppercase tracking-wide text-muted">Property Valuation (Market Estimate)</p>
              <Pill tone="green">Fair Value</Pill>
            </div>
            <p className="mt-2 font-display text-[26px] font-extrabold leading-tight text-primary">
              ETB 18,200,000 – 20,500,000
            </p>
            <p className="mt-1 text-[13px] font-semibold text-foreground/80">Estimated: ETB 19,350,000</p>

            <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-line pt-4">
              {[
                { icon: BadgeCheck, label: "Price / m²", value: "ETB 142,000" },
                { icon: Ruler, label: "Total Area", value: "136 m²" },
                { icon: TrendingUp, label: "YoY Change", value: "+9.8%", tone: "text-ok" },
              ].map(({ icon: Icon, label, value, tone }) => (
                <div key={label}>
                  <Icon className="h-4 w-4 text-golddeep" />
                  <dt className="mt-1 text-[11px] text-muted">{label}</dt>
                  <dd className={`font-display text-[14px] font-extrabold ${tone ?? "text-foreground"}`}>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Card>

        <Panel title="Rental Yield Calculator" icon={<Calculator className="h-4 w-4 text-primary" />}>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <p className="mb-1.5 text-[11.5px] text-muted">Estimated Monthly Rent</p>
              <p className="flex h-10 items-center rounded-lg border border-line px-3 text-[13.5px] font-bold">ETB 95,000</p>
            </div>
            <div>
              <p className="mb-1.5 text-[11.5px] text-muted">Property Value</p>
              <p className="flex h-10 items-center rounded-lg border border-line px-3 text-[13.5px] font-bold">ETB 19,350,000</p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-4 rounded-xl bg-brandsoft px-4 py-3">
            <div>
              <p className="text-[11.5px] text-muted">Rental Yield</p>
              <p className="font-display text-[26px] font-extrabold leading-none text-primary">5.89%</p>
              <p className="text-[11.5px] text-muted">Annual Return</p>
            </div>
            <button
              className="ml-auto inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream"
              type="button"
            >
              <Calculator className="h-4 w-4" /> Recalculate
            </button>
          </div>
        </Panel>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,0.8fr)]" id="analytics">
        <Panel
          title="Price per Square Meter Analysis"
          icon={<TrendingUp className="h-4 w-4 text-primary" />}
          action={
            <span className="flex rounded-lg border border-line p-0.5 text-[11px] font-semibold">
              {["6M", "1Y", "3Y"].map((range, index) => (
                <span className={`rounded-md px-2 py-0.5 ${index === 1 ? "bg-primary text-cream" : "text-muted"}`} key={range}>
                  {range}
                </span>
              ))}
            </span>
          }
        >
          <div className="flex items-baseline gap-3">
            <p className="font-display text-[24px] font-extrabold text-primary">ETB 142,000 / m²</p>
            <p className="text-[12.5px] font-semibold text-ok">▲ +9.8% (vs. last year)</p>
          </div>
          <PriceTrendChart data={priceSeries} />
        </Panel>

        <Panel title="Comparable Properties (Bole Area)" icon={<Scale className="h-4 w-4 text-primary" />} action={<span className="text-[11.5px] text-muted">View All (12)</span>}>
          <ul className="space-y-3">
            {comparables.map((item) => (
              <li className="flex items-center gap-3" key={item.title + item.area}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img alt="" className="h-14 w-20 rounded-xl object-cover" src={item.image} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-bold">{item.title}</p>
                  <p className="text-[11px] text-muted">
                    Bole, Addis Ababa · {item.area} m²
                  </p>
                  <p className="text-[12px] font-bold">{etb(item.price)}</p>
                  <p className="text-[11px] text-muted">{item.perSqm}</p>
                </div>
                <Pill tone="green">{item.change}</Pill>
                <Heart className="h-4 w-4 shrink-0 text-muted" />
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Market Insights" icon={<BarChart3 className="h-4 w-4 text-primary" />}>
          <ul className="divide-y divide-line text-[12.5px]">
            {insights.map(([label, value, tone]) => (
              <li className="flex items-center justify-between py-2.5" key={label}>
                <span className="text-muted">{label}</span>
                {tone === "good" ? (
                  <Pill tone="green">{value}</Pill>
                ) : tone === "warn" ? (
                  <Pill tone="gold">{value}</Pill>
                ) : tone === "up" ? (
                  <span className="font-bold text-ok">{value}</span>
                ) : (
                  <span className="font-bold text-foreground">{value}</span>
                )}
              </li>
            ))}
          </ul>
          <div className="mt-3 flex items-center gap-4 rounded-xl bg-surface/70 p-3">
            <Donut ariaLabel="Market demand index 78 of 100" color="#d6a441" size={64} stroke={8} value={78}>
              <span className="font-display text-[15px] font-extrabold">78</span>
            </Donut>
            <p className="text-[11.5px] leading-5 text-muted">
              Demand index for Bole apartments. Based on inquiries, viewings and offers on EthioEstate in the last 30 days.
            </p>
          </div>
        </Panel>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.35fr)_minmax(0,1fr)]" id="tenants">
        <Panel title="My Tenants (4)" icon={<Users className="h-4 w-4 text-primary" />} action={<Link className="text-[12px] font-semibold text-primary" href="/owner/finance">View leases →</Link>}>
          <ul className="space-y-2">
            {tenantList.map((tenant) => (
              <li
                className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 ${
                  tenant.active ? "border-primary/40 bg-brandsoft" : "border-line"
                }`}
                key={tenant.name}
              >
                <Avatar alt={tenant.name} size={40} src={tenant.avatar} ring={false} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-bold">{tenant.name}</p>
                  <p className="truncate text-[11.5px] text-muted">{tenant.unit}</p>
                </div>
                <Pill tone={tenant.status === "Active" ? "green" : "gold"}>{tenant.status}</Pill>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel id="maintenance" className="scroll-mt-24" title="Maintenance Request Details" icon={<Wrench className="h-4 w-4 text-primary" />} action={<Pill tone="blue">In Progress</Pill>}>
          <div className="flex flex-wrap gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt="Kitchen sink leakage" className="h-24 w-36 rounded-xl object-cover" src={IMG.maintenance} />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-bold">MR-2026-0147 · Kitchen Sink Leakage</p>
              <ul className="mt-1.5 space-y-1 text-[12px] text-muted">
                <li className="flex items-center gap-1.5"><Home className="h-3.5 w-3.5" /> Unit: A-101</li>
                <li className="flex items-center gap-1.5"><Users className="h-3.5 w-3.5" /> Requested by: Mekdes Tadesse</li>
                <li className="flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5" /> Submitted: Dec 20, 2026, 10:24 AM</li>
              </ul>
              <p className="mt-2 text-[12px] text-foreground/80">
                <span className="font-semibold">Priority:</span>{" "}
                <Pill tone="red">High</Pill>
              </p>
            </div>
          </div>
          <p className="mt-3 rounded-xl bg-surface/70 p-3 text-[12.5px] leading-6 text-foreground/80">
            The kitchen sink is leaking continuously from the pipe under the basin. It needs urgent repair to avoid further
            water damage.
          </p>
          <ol className="mt-4 grid grid-cols-4 gap-2">
            {requestSteps.map((step) => (
              <li className="text-center" key={step.label}>
                <span
                  className={`mx-auto grid h-7 w-7 place-items-center rounded-full ${
                    step.state === "done"
                      ? "bg-ok text-white"
                      : step.state === "active"
                        ? "bg-brandsoft text-primary ring-2 ring-primary"
                        : "bg-surface text-muted ring-1 ring-line"
                  }`}
                >
                  {step.state === "done" ? <Check className="h-3.5 w-3.5" /> : <ClipboardList className="h-3.5 w-3.5" />}
                </span>
                <p className="mt-1.5 text-[11px] font-semibold">{step.label}</p>
                <p className="text-[10.5px] text-muted">{step.time}</p>
              </li>
            ))}
          </ol>
          <div className="mt-4 flex flex-wrap gap-2">
            <button className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream" type="button">
              <Check className="h-4 w-4" /> Update Status
            </button>
            <button className="inline-flex h-10 items-center rounded-xl border border-line px-4 text-[12.5px] font-semibold" type="button">
              Assign Technician
            </button>
            <button className="inline-flex h-10 items-center rounded-xl border border-line px-4 text-[12.5px] font-semibold" type="button">
              Add Note
            </button>
          </div>
        </Panel>

        <Panel title="Landlord – Tenant Communication" icon={<MessageSquare className="h-4 w-4 text-primary" />}>
          <ul className="space-y-3 text-[12.5px]">
            <li className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-brandsoft px-3.5 py-2.5">
              Hello Mekdes, our maintenance team is now on site and working on the sink repair.
              <span className="mt-1 block text-right text-[10.5px] text-muted">Dec 21, 09:42 AM</span>
            </li>
            <li className="max-w-[85%] rounded-2xl rounded-bl-md bg-surface px-3.5 py-2.5">
              Thank you. Please let me know once it is completed.
              <span className="mt-1 block text-[10.5px] text-muted">Dec 21, 09:45 AM</span>
            </li>
            <li className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-brandsoft px-3.5 py-2.5">
              The repair is completed and tested. Kindly confirm if everything is working well.
              <span className="mt-1 block text-right text-[10.5px] text-muted">Dec 21, 11:18 AM</span>
            </li>
          </ul>
          <form action="/messages" className="mt-3 flex items-center gap-2 rounded-xl border border-line px-3 py-2">
            <label className="sr-only" htmlFor="tenant-reply">Reply to tenant</label>
            <input className="w-full bg-transparent text-[12.5px] outline-none" id="tenant-reply" placeholder="Reply to Mekdes..." />
            <button className="inline-flex h-8 items-center rounded-lg bg-primary px-3 text-[12px] font-bold text-cream" type="submit">
              Send
            </button>
          </form>
          <div className="mt-3 flex items-center gap-2 text-[11.5px] text-muted">
            <IconBox className="h-7 w-7" tone="green"><BadgeCheck className="h-3.5 w-3.5" /></IconBox>
            Messages are logged for dispute protection.
          </div>
        </Panel>
      </div>
    </PortalShell>
  )
}
