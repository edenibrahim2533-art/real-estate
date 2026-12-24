import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  Bell,
  Building2,
  CalendarDays,
  Check,
  ChevronRight,
  Clock,
  FileText,
  Heart,
  MapPin,
  MessageSquare,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  TrendingUp,
  Video,
  Wallet,
  Wrench,
} from "lucide-react"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { PhoneFrame, PhoneHeader, PhoneNav, PhoneStatus, PhoneTabs } from "@/components/ee/phone"
import { Avatar, Pill } from "@/components/ee/ui"
import { IMG, etb, maintenanceRequests, tenants } from "@/lib/ee-data"

export const metadata: Metadata = {
  title: "EthioEstate mobile app — tenant & rental intelligence screens",
  description: "Valuation, price per m², comparables, rental yield calculator, tenant management, maintenance and landlord chat screens.",
}

const priceBars = [
  { month: "Jul", value: 56 },
  { month: "Aug", value: 64 },
  { month: "Sep", value: 70 },
  { month: "Oct", value: 68 },
  { month: "Nov", value: 84 },
  { month: "Dec", value: 100 },
]

const comparables = [
  { title: "3 Bedroom Apartment", area: "Bole | 205 m²", price: etb(22_800_000), image: IMG.apartment },
  { title: "3 Bedroom Apartment", area: "Bole | 212 m²", price: etb(23_500_000), image: IMG.townhouse },
  { title: "3 Bedroom Apartment", area: "Bole | 198 m²", price: etb(22_400_000), image: IMG.villa },
]

const quickActions = [
  { label: "Make Payment", icon: Wallet },
  { label: "Request Maintenance", icon: Wrench },
  { label: "Contact Landlord", icon: MessageSquare },
  { label: "Lease Details", icon: FileText },
]

const chat = [
  { me: true, text: "Hello Ato Daniel, The kitchen sink is leaking again. Can you please send a technician today?", time: "10:24 AM ✓✓" },
  { me: false, text: "Hello Selam, Thank you for informing me. I have already created a maintenance request and assigned our technician. He will visit this afternoon.", time: "10:32 AM" },
  { me: true, text: "Great, thank you!", time: "10:33 AM ✓✓" },
]

export default function TenantMobilePage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-golddeep">Mobile app · Tenant experience</p>
            <h1 className="mt-2 font-display text-[34px] font-extrabold leading-tight">
              Tenant &amp; rental intelligence screens
            </h1>
            <p className="mt-2 text-[14px] leading-7 text-muted">
              Market valuation, price per m², comparable sales and rental yield tools alongside the tenant portal —
              lease, payments, maintenance and landlord chat.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link className="inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-white px-4 text-[12.5px] font-semibold" href="/mobile">
              Customer screens <ArrowRight className="h-4 w-4" />
            </Link>
            <Link className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream" href="/tenant">
              Open tenant portal
            </Link>
          </div>
        </div>

        <div className="no-scrollbar mt-8 flex gap-6 overflow-x-auto pb-4 xl:grid xl:grid-cols-4 xl:overflow-visible">
          {/* 1. Property Intelligence home */}
          <PhoneFrame label="Property Intelligence">
            <div className="bg-deep pb-4 text-cream">
              <PhoneStatus />
              <div className="flex items-center justify-between px-4 pb-3">
                <span className="flex items-center gap-1.5">
                  <span className="grid h-6 w-6 place-items-center rounded-md bg-gold text-[11px] font-extrabold text-deep">E</span>
                  <span className="font-display text-[14px] font-extrabold">EthioEstate</span>
                </span>
                <Bell className="h-4 w-4" />
              </div>
              <div className="px-4">
                <p className="font-display text-[19px] font-extrabold leading-tight">Property Intelligence</p>
                <p className="mt-1 text-[10.5px] text-cream/75">Make smarter real estate decisions in Ethiopia</p>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt="Addis Ababa skyline" className="mt-3 h-20 w-full object-cover" src={IMG.hero} />
            </div>

            <div className="-mt-4 px-3">
              <ul className="grid grid-cols-2 gap-2">
                {[
                  { label: "Valuation", desc: "Estimate value", icon: TrendingUp },
                  { label: "Price / m²", desc: "Market analysis", icon: Building2 },
                  { label: "Comparables", desc: "Similar properties", icon: Search },
                  { label: "Yield Calculator", desc: "Rental returns", icon: Wallet },
                ].map(({ label, desc, icon: Icon }) => (
                  <li className="rounded-2xl border border-line bg-white p-3 shadow-card" key={label}>
                    <Icon className="h-4 w-4 text-golddeep" />
                    <p className="mt-1.5 text-[11.5px] font-bold">{label}</p>
                    <p className="text-[9px] text-muted">{desc}</p>
                  </li>
                ))}
              </ul>
              <div className="mt-3 rounded-2xl border border-line bg-white p-3 shadow-card">
                <p className="text-[11px] font-extrabold">Market Snapshot – Addis Ababa</p>
                <div className="mt-2 flex gap-4">
                  <div className="flex-1">
                    <p className="font-display text-[14px] font-extrabold text-primary">ETB 112,400</p>
                    <p className="text-[8.5px] text-muted">Avg. price / m²</p>
                    <p className="text-[9px] font-bold text-ok">+3.8%</p>
                  </div>
                  <div className="flex-1">
                    <p className="font-display text-[14px] font-extrabold text-primary">6.4%</p>
                    <p className="text-[8.5px] text-muted">Avg. rental yield</p>
                    <p className="text-[9px] font-bold text-ok">+0.5%</p>
                  </div>
                </div>
              </div>
            </div>
            <PhoneNav active="Home" />
          </PhoneFrame>

          {/* 2. Price per square meter */}
          <PhoneFrame label="Price per Square Meter">
            <PhoneHeader title="Price per Square Meter" />
            <div className="grid grid-cols-2 gap-2 px-3 pt-3">
              <span className="flex h-8 items-center justify-between rounded-lg border border-line bg-white px-2.5 text-[10px] font-semibold">
                Addis Ababa <ChevronRight className="h-3 w-3 rotate-90 text-muted" />
              </span>
              <span className="flex h-8 items-center justify-between rounded-lg border border-line bg-white px-2.5 text-[10px] font-semibold">
                Bole <ChevronRight className="h-3 w-3 rotate-90 text-muted" />
              </span>
            </div>
            <PhoneTabs active={0} tabs={["Apartment", "House", "Villa", "Land"]} />
            <div className="px-3 pt-3 text-center">
              <p className="text-[10px] font-semibold text-muted">Avg. Price per m²</p>
              <p className="font-display text-[22px] font-extrabold text-primary">ETB 112,400</p>
              <p className="text-[9.5px] font-semibold text-ok">↑ +3.8% (vs. last 3 months)</p>
            </div>
            <div className="mt-3 px-3">
              <div className="rounded-2xl border border-line bg-white p-3 shadow-card">
                <div className="flex h-28 items-end gap-1.5">
                  {priceBars.map((bar) => (
                    <div className="flex flex-1 flex-col items-center justify-end gap-1" key={bar.month}>
                      <div className="w-full rounded-t-md bg-gradient-to-t from-[#1f7a4d]/40 to-[#1f7a4d]" style={{ height: `${bar.value}%` }} />
                      <span className="text-[8px] text-muted">{bar.month}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex justify-center gap-1 text-[8.5px] font-semibold">
                  {["3M", "6M", "1Y", "All"].map((range, index) => (
                    <span className={`rounded px-2 py-0.5 ${index === 1 ? "bg-primary text-cream" : "bg-surface text-muted"}`} key={range}>
                      {range}
                    </span>
                  ))}
                </div>
              </div>
              <p className="mt-3 text-[10px] font-bold">Price Range (Apartment – Bole)</p>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-brandsoft px-2.5 py-2">
                  <p className="text-[8.5px] text-muted">Min</p>
                  <p className="text-[11px] font-bold text-primary">ETB 78,000 / m²</p>
                </div>
                <div className="rounded-xl bg-goldsoft px-2.5 py-2">
                  <p className="text-[8.5px] text-muted">Max</p>
                  <p className="text-[11px] font-bold text-golddeep">ETB 158,000 / m²</p>
                </div>
              </div>
            </div>
            <PhoneNav active="Search" />
          </PhoneFrame>

          {/* 3. Comparable properties */}
          <PhoneFrame label="Comparable Properties">
            <PhoneHeader title="Comparable Properties" />
            <div className="px-3 pt-3">
              <div className="flex gap-2.5 rounded-2xl border border-line bg-white p-2.5 shadow-card">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img alt="" className="h-16 w-20 rounded-xl object-cover" src={IMG.apartment} />
                <div className="min-w-0 flex-1">
                  <p className="text-[8.5px] text-muted">Selected Property</p>
                  <p className="text-[11.5px] font-bold">3 Bedroom Apartment</p>
                  <p className="flex items-center gap-1 text-[9px] text-muted"><MapPin className="h-2.5 w-2.5" /> Bole, Addis Ababa</p>
                  <p className="text-[9.5px] font-semibold">210 m²</p>
                </div>
              </div>

              <p className="mt-3 text-[10.5px] font-bold">Market Comparison (Last 6 Months)</p>
              <ul className="mt-2 grid grid-cols-3 gap-2 text-center">
                {[
                  ["ETB 23.6M", "Subject"],
                  ["ETB 22.9M", "Market Avg."],
                  ["+3.1%", "Difference"],
                ].map(([value, label], index) => (
                  <li className={`rounded-xl px-2 py-2 ${index === 2 ? "bg-oksoft" : "bg-surface"}`} key={label}>
                    <p className={`text-[11.5px] font-bold ${index === 2 ? "text-ok" : "text-foreground"}`}>{value}</p>
                    <p className="text-[8.5px] text-muted">{label}</p>
                  </li>
                ))}
              </ul>

              <div className="mt-3 flex items-center justify-between">
                <p className="text-[10.5px] font-bold">Similar Properties (5)</p>
                <SlidersHorizontal className="h-3.5 w-3.5 text-muted" />
              </div>
              <ul className="mt-2 space-y-2">
                {comparables.map((item) => (
                  <li className="flex items-center gap-2.5 rounded-xl border border-line bg-white p-2" key={item.area}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img alt="" className="h-12 w-16 rounded-lg object-cover" src={item.image} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[10.5px] font-bold">{item.title}</p>
                      <p className="text-[9px] text-muted">{item.area}</p>
                      <p className="text-[10.5px] font-extrabold text-primary">{item.price}</p>
                    </div>
                    <Heart className="h-3.5 w-3.5 text-muted" />
                  </li>
                ))}
              </ul>
            </div>
            <PhoneNav active="Search" />
          </PhoneFrame>

          {/* 4. Rental yield calculator */}
          <PhoneFrame label="Rental Yield Calculator">
            <PhoneHeader title="Rental Yield Calculator" />
            <PhoneTabs tabs={["Buy-to-Rent", "Existing Property"]} />
            <div className="space-y-3 px-3 pt-3">
              {[
                ["Property Price", "ETB 23,600,000"],
                ["Expected Monthly Rent", "ETB 150,000"],
                ["Annual Expenses (Maintenance, Mgmt, etc.)", "ETB 240,000"],
              ].map(([label, value]) => (
                <label className="block" key={label}>
                  <span className="mb-1 block text-[9.5px] font-semibold text-muted">{label}</span>
                  <span className="flex h-9 items-center rounded-lg border border-line bg-white px-2.5 text-[11px] font-bold">{value}</span>
                </label>
              ))}
              <button className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-primary text-[11px] font-bold text-cream" type="button">
                <Wallet className="h-3.5 w-3.5" /> Calculate Yield
              </button>
              <div className="rounded-2xl border border-line bg-brandsoft/70 p-3">
                <p className="text-[9.5px] text-muted">Rental Yield (Annual)</p>
                <p className="font-display text-[26px] font-extrabold text-ok">6.36%</p>
                <ul className="mt-2 space-y-1.5 text-[10px]">
                  {[
                    ["Annual Rental Income", "ETB 1,800,000"],
                    ["Net Rental Income", "ETB 1,560,000"],
                    ["Monthly Cash Flow", "ETB 130,000"],
                  ].map(([label, value]) => (
                    <li className="flex justify-between" key={label}>
                      <span className="text-muted">{label}</span>
                      <span className="font-bold">{value}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <PhoneNav active="Search" />
          </PhoneFrame>

          {/* 5. Tenant home */}
          <PhoneFrame label="Tenant Home">
            <div className="bg-deep pb-4 text-cream">
              <PhoneStatus />
              <div className="flex items-center gap-2.5 px-4 pb-3">
                <Avatar alt="Selam Bekele" size={36} src={IMG.avatarAgent} ring={false} />
                <div className="flex-1">
                  <p className="text-[12.5px] font-bold">Hello, Selam</p>
                  <p className="text-[9.5px] text-cream/65">Tenant</p>
                </div>
                <Bell className="h-4 w-4" />
              </div>
              <div className="mx-3 flex gap-1 rounded-xl bg-cream/10 p-1 text-[9px] font-bold">
                {["My Lease", "Payments", "Requests", "Messages"].map((tab, index) => (
                  <span className={`flex-1 rounded-lg px-1 py-1.5 text-center ${index === 0 ? "bg-cream text-deep" : "text-cream/75"}`} key={tab}>
                    {tab}
                  </span>
                ))}
              </div>
            </div>
            <div className="px-3 pt-3">
              <div className="rounded-2xl border border-line bg-white p-2.5 shadow-card">
                <div className="flex gap-2.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img alt="Bole Apartment" className="h-14 w-20 rounded-xl object-cover" src={IMG.townhouse} />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11.5px] font-bold">My Rental Property</p>
                    <p className="text-[9px] text-muted">Bole, Addis Ababa</p>
                    <p className="text-[10px] font-semibold">2 Bedroom Apartment</p>
                  </div>
                  <ChevronRight className="h-3.5 w-3.5 text-muted" />
                </div>
                <ul className="mt-2.5 grid grid-cols-3 gap-2 border-t border-line pt-2 text-center">
                  {[
                    ["Lease Status", "Active"],
                    ["Monthly Rent", "ETB 35,000"],
                    ["Next Payment", "Jan 5, 2027"],
                  ].map(([label, value], index) => (
                    <li key={label}>
                      <p className="text-[8px] text-muted">{label}</p>
                      <p className={`text-[9.5px] font-bold ${index === 1 ? "text-primary" : index === 0 ? "text-ok" : ""}`}>{value}</p>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="mt-4 text-[11.5px] font-extrabold">Quick Actions</p>
              <ul className="mt-2 grid grid-cols-2 gap-2">
                {quickActions.map(({ label, icon: Icon }) => (
                  <li className="flex items-center gap-2 rounded-xl border border-line bg-white px-2.5 py-2.5 text-[9.5px] font-bold shadow-card" key={label}>
                    <Icon className="h-3.5 w-3.5 text-golddeep" /> {label}
                  </li>
                ))}
              </ul>
            </div>
            <PhoneNav active="Home" />
          </PhoneFrame>

          {/* 6. Tenant management */}
          <PhoneFrame label="Tenant Management">
            <PhoneHeader title="Tenant Management" />
            <PhoneTabs tabs={["Active (12)", "Expiring (3)", "All Tenants"]} />
            <div className="flex items-center gap-2 px-3 pt-3">
              <span className="flex h-8 flex-1 items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 text-[9.5px] text-muted">
                <Search className="h-3 w-3" /> Search tenant, property...
              </span>
              <span className="grid h-8 w-8 place-items-center rounded-lg border border-line text-muted">
                <SlidersHorizontal className="h-3 w-3" />
              </span>
            </div>
            <ul className="mt-3 space-y-2.5 px-3">
              {tenants.map((tenant) => (
                <li className="flex items-center gap-2.5 rounded-2xl border border-line bg-white p-2.5 shadow-card" key={tenant.name}>
                  <Avatar alt={tenant.name} size={34} src={tenant.avatar} ring={false} />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11.5px] font-bold">{tenant.name}</p>
                    <p className="text-[9px] text-muted">{tenant.unit}</p>
                    <p className="text-[10px] font-bold text-primary">{tenant.rent}</p>
                  </div>
                  <Pill tone="green">{tenant.status}</Pill>
                  <ChevronRight className="h-3.5 w-3.5 text-muted" />
                </li>
              ))}
            </ul>
            <div className="px-3 pt-4">
              <button className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-primary text-[11px] font-bold text-cream" type="button">
                <Plus className="h-3.5 w-3.5" /> Add Tenant
              </button>
            </div>
            <PhoneNav active="Account" />
          </PhoneFrame>

          {/* 7. Maintenance requests */}
          <PhoneFrame label="Maintenance Requests">
            <PhoneHeader title="Maintenance Requests" />
            <PhoneTabs tabs={["My Requests", "Property Requests"]} />
            <ul className="mt-3 space-y-2.5 px-3">
              {maintenanceRequests.map((request) => (
                <li className="flex items-center gap-2.5 rounded-2xl border border-line bg-white p-2.5 shadow-card" key={request.id}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img alt="" className="h-12 w-12 rounded-xl object-cover" src={request.image} />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11.5px] font-bold">{request.title}</p>
                    <p className="text-[9px] text-muted">{request.unit}</p>
                    <p className="text-[9px] text-muted">{request.id}</p>
                  </div>
                  <Pill tone={request.status === "In Progress" ? "gold" : request.status === "Resolved" ? "green" : "grey"}>
                    {request.status}
                  </Pill>
                </li>
              ))}
            </ul>
            <div className="px-3 pt-4">
              <button className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-primary text-[11px] font-bold text-cream" type="button">
                <Plus className="h-3.5 w-3.5" /> New Maintenance Request
              </button>
            </div>
            <PhoneNav active="Messages" />
          </PhoneFrame>

          {/* 8. Request details */}
          <PhoneFrame label="Request Details">
            <PhoneHeader right={<Pill tone="gold">In Progress</Pill>} title="Request Details" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt="Water leakage under the kitchen sink" className="h-32 w-full object-cover" src={IMG.maintenance} />
            <div className="px-3 pt-3">
              <p className="font-display text-[15px] font-extrabold">Water Leakage</p>
              <p className="text-[9.5px] text-muted">#MR-2045 · Dec 23, 2026, 10:24 AM</p>
              <p className="mt-1 flex items-center gap-1 text-[9.5px] font-semibold">
                <MapPin className="h-3 w-3 text-muted" /> Bole Apartment – Unit 302
              </p>
              <p className="mt-3 text-[10px] font-bold">Description</p>
              <p className="text-[9.5px] leading-4 text-foreground/80">
                Water is leaking from the kitchen sink and needs urgent repair.
              </p>

              <p className="mt-3 text-[10px] font-bold">Tracking</p>
              <ol className="mt-2 space-y-2.5">
                {[
                  ["Request Submitted", "Dec 23, 2026, 10:24 AM", "done"],
                  ["Assigned to Technician", "Dec 23, 2026, 11:10 AM", "done"],
                  ["In Progress", "Technician is working on the issue", "active"],
                  ["Resolved", "Awaiting confirmation", "todo"],
                ].map(([label, time, state]) => (
                  <li className="flex gap-2" key={label}>
                    <span className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full text-[8px] ${state === "done" ? "bg-ok text-white" : state === "active" ? "bg-gold text-deep" : "bg-surface text-muted ring-1 ring-line"}`}>
                      {state === "done" ? <Check className="h-2.5 w-2.5" /> : ""}
                    </span>
                    <span>
                      <span className="block text-[10px] font-bold">{label}</span>
                      <span className="block text-[9px] text-muted">{time}</span>
                    </span>
                  </li>
                ))}
              </ol>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <span className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-line text-[10px] font-bold">
                  <MessageSquare className="h-3.5 w-3.5" /> Message
                </span>
                <span className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-primary text-[10px] font-bold text-cream">
                  <Wrench className="h-3.5 w-3.5" /> Update Status
                </span>
              </div>
            </div>
            <PhoneNav active="Messages" />
          </PhoneFrame>

          {/* 9. Landlord chat */}
          <PhoneFrame label="Landlord – Tenant Chat">
            <PhoneHeader title="Landlord – Tenant Chat" />
            <div className="flex items-center gap-2 border-b border-line bg-white px-3 py-2">
              <ChevronRight className="h-3 w-3 rotate-180 text-muted" />
              <Avatar alt="Ato Daniel Bekele" size={26} src={IMG.avatarOwner} ring={false} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[10.5px] font-bold">Ato Daniel Bekele</p>
                <p className="truncate text-[8.5px] text-muted">Landlord · Bole Apartment</p>
              </div>
              <Phone className="h-3.5 w-3.5 text-primary" />
              <Video className="h-3.5 w-3.5 text-primary" />
            </div>
            <div className="space-y-2.5 bg-surface/60 px-3 py-3">
              {chat.map((message) => (
                <div className={`max-w-[88%] rounded-2xl px-3 py-2 text-[9.5px] leading-4 ${message.me ? "ml-auto rounded-br-md bg-primary text-cream" : "rounded-bl-md bg-white shadow-card"}`} key={message.text}>
                  {message.text}
                  <span className={`mt-1 block text-right text-[8px] ${message.me ? "text-cream/70" : "text-muted"}`}>{message.time}</span>
                </div>
              ))}
              <div className={`flex max-w-[88%] items-center gap-2 rounded-2xl px-3 py-2 ${"ml-auto rounded-br-md bg-primary text-cream"}`}>
                <FileText className="h-5 w-5" />
                <span>
                  <span className="block text-[9.5px] font-bold">Leakage Photo.jpg</span>
                  <span className="block text-[8px] text-cream/70">1.8 MB</span>
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 border-t border-line bg-white px-3 py-2.5">
              <Plus className="h-4 w-4 text-muted" />
              <span className="flex h-8 flex-1 items-center rounded-xl border border-line px-2.5 text-[9.5px] text-muted">Type a message...</span>
              <span className="grid h-8 w-8 place-items-center rounded-full bg-primary text-cream">
                <Phone className="h-3.5 w-3.5" />
              </span>
            </div>
          </PhoneFrame>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-white p-5 shadow-card">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-brandsoft text-primary">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-[15px] font-bold">Everything is tracked and protected</p>
            <p className="text-[12.5px] text-muted">
              Maintenance requests, lease milestones and landlord conversations are logged for dispute protection.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-muted">
            <CalendarDays className="h-4 w-4" /> Dec 23, 2026 · ታህሳስ 14, 2019
          </span>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
