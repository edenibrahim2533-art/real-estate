import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  Bell,
  BedDouble,
  Car,
  Check,
  ChevronRight,
  CalendarDays,
  Heart,
  HelpCircle,
  Home,
  Info,
  LogOut,
  Mail,
  MapPin,
  Phone,
  Plus,
  Ruler,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  Users,
  Wrench,
} from "lucide-react"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { PhoneFrame, PhoneHeader, PhoneNav, PhoneStatus, PhoneTabs } from "@/components/ee/phone"
import { Avatar, Pill } from "@/components/ee/ui"
import { IMG, etb, inquiries, notifications, savedSearches, viewings } from "@/lib/ee-data"

export const metadata: Metadata = {
  title: "EthioEstate mobile app — customer screens",
  description: "Home, favorites, saved searches, inquiries, viewings, notifications and profile screens from the EthioEstate customer app.",
}

const favoriteItems = [
  { title: "3 Bedroom Apartment", location: "Bole, Addis Ababa", price: etb(18_500_000), type: "Apartment", image: IMG.apartment, beds: 3, baths: 2, area: 135 },
  { title: "Modern Villa", location: "Kazanchis, Addis Ababa", price: etb(45_000_000), type: "House", image: IMG.villa, beds: 5, baths: 4, area: 420 },
  { title: "2 Bedroom Apartment", location: "Ayat, Addis Ababa", price: etb(9_800_000), type: "Apartment", image: IMG.townhouse, beds: 2, baths: 2, area: 98 },
]

const profileMenu = [
  { label: "Personal Information", icon: Users, meta: "" },
  { label: "Preferences", icon: SlidersHorizontal, meta: "ETB · EN" },
  { label: "Saved Searches", icon: Search, meta: "" },
  { label: "Notification Settings", icon: Bell, meta: "" },
  { label: "Security & Privacy", icon: ShieldCheck, meta: "Password, 2FA" },
  { label: "Language", icon: Info, meta: "English / አማርኛ" },
  { label: "Help & Support", icon: HelpCircle, meta: "" },
]

export default function CustomerMobilePage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-golddeep">Mobile app · iOS &amp; Android</p>
            <h1 className="mt-2 font-display text-[34px] font-extrabold leading-tight">Customer app screens</h1>
            <p className="mt-2 text-[14px] leading-7 text-muted">
              The complete customer journey — from discovery and saved searches to inquiries, viewings, notifications and
              profile settings — designed to match the EthioEstate mobile UI kit.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link className="inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-white px-4 text-[12.5px] font-semibold" href="/mobile/tenant">
              Tenant &amp; rental tools <ArrowRight className="h-4 w-4" />
            </Link>
            <Link className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream" href="/customer">
              Open web dashboard
            </Link>
          </div>
        </div>

        <div className="no-scrollbar mt-8 flex gap-6 overflow-x-auto pb-4 xl:grid xl:grid-cols-4 xl:overflow-visible">
          {/* 1. Home */}
          <PhoneFrame label="Home">
            <div className="bg-deep text-cream">
              <PhoneStatus />
              <div className="flex items-center justify-between px-4 pb-2">
                <span className="flex items-center gap-1.5">
                  <span className="grid h-6 w-6 place-items-center rounded-md bg-gold text-[11px] font-extrabold text-deep">E</span>
                  <span className="font-display text-[14px] font-extrabold">EthioEstate</span>
                </span>
                <span className="relative">
                  <Bell className="h-4 w-4" />
                  <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-danger" />
                </span>
              </div>
              <div className="flex items-center gap-2.5 px-4 pb-3">
                <Avatar alt="Daniel Bekele" size={38} src={IMG.avatarCustomer} ring={false} />
                <div className="flex-1">
                  <p className="text-[12.5px] font-bold">Welcome, Daniel</p>
                  <p className="text-[10px] text-cream/65">Customer Account</p>
                </div>
                <span className="rounded-full bg-cream px-2.5 py-1 text-[10px] font-bold text-deep">ETB ▾</span>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt="Addis Ababa skyline" className="h-16 w-full object-cover" src={IMG.hero} />
            </div>

            <div className="-mt-3 px-3">
              <ul className="grid grid-cols-4 gap-1 rounded-2xl border border-line bg-white p-2.5 text-center shadow-card">
                {[
                  [Heart, "12", "Favorites"],
                  [Search, "3", "Saved Searches"],
                  [Mail, "5", "Inquiries"],
                  [CalendarDays, "2", "Viewings"],
                ].map(([Icon, value, label]) => {
                  const IconComponent = Icon as typeof Heart
                  return (
                    <li key={String(label)}>
                      <IconComponent className="mx-auto h-4 w-4 text-golddeep" />
                      <p className="mt-0.5 font-display text-[14px] font-extrabold">{String(value)}</p>
                      <p className="text-[8.5px] leading-3 text-muted">{String(label)}</p>
                    </li>
                  )
                })}
              </ul>
            </div>

            <div className="px-3 pt-4">
              <div className="flex items-center justify-between">
                <p className="font-display text-[14px] font-extrabold">Recommended for You</p>
                <span className="text-[10px] font-semibold text-primary">See All →</span>
              </div>
              <article className="mt-2 rounded-2xl border border-line bg-white p-2 shadow-card">
                <div className="relative overflow-hidden rounded-xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img alt="3 Bedroom Apartment in Bole" className="h-28 w-full object-cover" src={IMG.apartment} />
                  <span className="absolute left-2 top-2 rounded bg-primary px-1.5 py-0.5 text-[9px] font-bold text-cream">For Sale</span>
                  <span className="absolute left-2 top-7 rounded bg-white/90 px-1.5 py-0.5 text-[9px] font-bold text-ok">✓ Verified</span>
                  <Heart className="absolute right-2 top-2 h-4 w-4 fill-danger text-danger" />
                </div>
                <div className="p-1.5">
                  <p className="text-[12px] font-bold">3 Bedroom Apartment</p>
                  <p className="flex items-center gap-1 text-[10px] text-muted">
                    <MapPin className="h-3 w-3" /> Bole, Addis Ababa
                  </p>
                  <p className="mt-1 font-display text-[15px] font-extrabold text-primary">{etb(18_500_000)}</p>
                  <p className="mt-1 flex items-center gap-3 text-[10px] text-muted">
                    <span className="inline-flex items-center gap-1"><BedDouble className="h-3 w-3" /> 3</span>
                    <span className="inline-flex items-center gap-1"><Wrench className="h-3 w-3" /> 2</span>
                    <span className="inline-flex items-center gap-1"><Ruler className="h-3 w-3" /> 135 m²</span>
                  </p>
                </div>
              </article>
            </div>
            <PhoneNav active="Home" />
          </PhoneFrame>

          {/* 2. Favorites */}
          <PhoneFrame label="My Favorites">
            <PhoneHeader right={<Search className="h-4 w-4" />} title="My Favorites" />
            <PhoneTabs tabs={["All (12)", "For Sale (7)", "For Rent (5)"]} />
            <ul className="space-y-2.5 px-3 pt-3">
              {favoriteItems.map((item) => (
                <li className="rounded-2xl border border-line bg-white p-2 shadow-card" key={item.title}>
                  <div className="flex gap-2.5">
                    <div className="relative">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img alt={item.title} className="h-[62px] w-[76px] rounded-xl object-cover" src={item.image} />
                      <span className="absolute right-1 top-1 grid h-4 w-4 place-items-center rounded-full bg-white">
                        <Heart className="h-2.5 w-2.5 fill-danger text-danger" />
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className={`rounded px-1.5 py-0.5 text-[8.5px] font-bold ${item.type === "Apartment" ? "bg-primary text-cream" : "bg-gold text-deep"}`}>
                        {item.type}
                      </span>
                      <p className="mt-1 truncate text-[11.5px] font-bold">{item.title}</p>
                      <p className="flex items-center gap-1 text-[9.5px] text-muted">
                        <MapPin className="h-2.5 w-2.5" /> {item.location}
                      </p>
                      <p className="font-display text-[13px] font-extrabold text-primary">{item.price}</p>
                      <p className="mt-0.5 flex items-center gap-2 text-[9px] text-muted">
                        <span className="inline-flex items-center gap-1"><BedDouble className="h-2.5 w-2.5" /> {item.beds}</span>
                        <span className="inline-flex items-center gap-1"><Car className="h-2.5 w-2.5" /> {item.baths}</span>
                        <span className="inline-flex items-center gap-1"><Ruler className="h-2.5 w-2.5" /> {item.area} m²</span>
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </PhoneFrame>

          {/* 3. Saved searches */}
          <PhoneFrame label="Saved Searches">
            <PhoneHeader right={<Plus className="h-4 w-4" />} title="Saved Searches" />
            <ul className="space-y-2.5 px-3 pt-4">
              {savedSearches.map((search) => (
                <li className="rounded-2xl border border-line bg-white p-3 shadow-card" key={search.name}>
                  <div className="flex items-start gap-2.5">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brandsoft text-primary">
                      <Search className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[12px] font-bold">{search.name}</p>
                      <p className="text-[10px] text-muted">{search.meta}</p>
                      <p className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-semibold text-ok">
                        ↗ {search.updates}
                      </p>
                    </div>
                    <div className="flex flex-col items-center gap-3">
                      <span className={`flex h-4 w-8 items-center rounded-full px-0.5 ${search.active ? "bg-ok" : "bg-line"}`}>
                        <span className={`h-3 w-3 rounded-full bg-white ${search.active ? "ml-auto" : ""}`} />
                      </span>
                      <span className="text-muted">⋮</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="px-3 pt-3">
              <p className="rounded-xl bg-goldsoft/70 px-3 py-2.5 text-[10px] leading-4 text-golddeep">
                Get notified the moment a listing matches a saved search. Toggle a search off to pause alerts.
              </p>
            </div>
          </PhoneFrame>

          {/* 4. Inquiries */}
          <PhoneFrame label="My Inquiries">
            <PhoneHeader title="My Inquiries" />
            <PhoneTabs tabs={["All (5)", "Pending (2)", "Replied (3)"]} />
            <ul className="space-y-2.5 px-3 pt-3">
              {inquiries.map((inquiry) => (
                <li className="rounded-2xl border border-line bg-white p-2.5 shadow-card" key={inquiry.title + inquiry.time}>
                  <div className="flex gap-2.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img alt="" className="h-[58px] w-[64px] rounded-xl object-cover" src={inquiry.image} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="truncate text-[12px] font-bold">{inquiry.title}</p>
                        <span className={`rounded px-1.5 py-0.5 text-[8.5px] font-bold ${inquiry.status === "Replied" ? "bg-oksoft text-ok" : "bg-goldsoft text-golddeep"}`}>
                          {inquiry.status}
                        </span>
                      </div>
                      <p className="flex items-center gap-1 text-[9.5px] text-muted">
                        <MapPin className="h-2.5 w-2.5" /> {inquiry.location}
                      </p>
                      <p className="mt-1 line-clamp-2 text-[10px] leading-4 text-foreground/80">{inquiry.message}</p>
                      <p className="mt-1 text-right text-[9px] text-muted">{inquiry.time}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <PhoneNav active="Messages" />
          </PhoneFrame>

          {/* 5. Viewing appointments */}
          <PhoneFrame label="Viewing Appointments">
            <PhoneHeader right={<span className="rounded-lg bg-gold px-2 py-1 text-[9.5px] font-bold text-deep">+ Request</span>} title="Viewing Appointments" />
            <PhoneTabs tabs={["Upcoming (2)", "Past (6)"]} />
            <div className="px-3 pt-3">
              <p className="text-[11px] font-bold text-muted">This Week</p>
              <ul className="mt-2 space-y-2.5">
                {viewings.map((viewing) => (
                  <li className="rounded-2xl border border-line bg-white p-2.5 shadow-card" key={viewing.title}>
                    <div className="flex gap-2.5">
                      <span className="grid h-14 w-12 shrink-0 place-items-center rounded-xl bg-goldsoft text-center">
                        <span>
                          <span className="block text-[9px] font-semibold text-golddeep">{viewing.day}</span>
                          <span className="block font-display text-[13px] font-extrabold text-deep">{viewing.date}</span>
                        </span>
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="flex items-center gap-1 text-[10.5px] font-bold">
                          <span className="text-muted">◷</span> {viewing.time}
                        </p>
                        <p className="truncate text-[11.5px] font-bold">{viewing.title}</p>
                        <p className="flex items-center gap-1 text-[9.5px] text-muted">
                          <MapPin className="h-2.5 w-2.5" /> {viewing.location}
                        </p>
                        <div className="mt-1.5 flex items-center gap-2">
                          <Avatar alt={viewing.agent} size={22} src={IMG.avatarAgent} ring={false} />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[10px] font-bold">{viewing.agent}</span>
                            <span className="block text-[8.5px] text-muted">Listing Agent</span>
                          </span>
                          <Pill tone={viewing.status === "Confirmed" ? "green" : "gold"}>{viewing.status}</Pill>
                          <span className="grid h-6 w-6 place-items-center rounded-lg border border-line text-primary"><Phone className="h-3 w-3" /></span>
                          <span className="grid h-6 w-6 place-items-center rounded-lg border border-line text-primary"><Mail className="h-3 w-3" /></span>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <PhoneNav active="Home" />
          </PhoneFrame>

          {/* 6. Notifications */}
          <PhoneFrame label="Notifications">
            <PhoneHeader right={<span className="text-[9.5px] font-semibold text-cream/80">Mark all read</span>} title="Notifications" />
            <PhoneTabs tabs={["All", "Listings", "Appointments", "Account"]} />
            <ul className="mt-3 space-y-2 px-3">
              {notifications.map((item) => (
                <li className="flex gap-2.5 rounded-2xl border border-line bg-white p-2.5 shadow-card" key={item.title}>
                  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${item.tone === "gold" ? "bg-goldsoft text-golddeep" : "bg-brandsoft text-primary"}`}>
                    <Bell className="h-3.5 w-3.5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5">
                      <span className="text-[11.5px] font-bold">{item.title}</span>
                      {item.unread && <span className="h-1.5 w-1.5 rounded-full bg-danger" />}
                    </span>
                    <span className="mt-0.5 block text-[10px] leading-4 text-muted">{item.body}</span>
                    <span className="mt-1 block text-[9px] text-muted">{item.time}</span>
                  </span>
                </li>
              ))}
            </ul>
          </PhoneFrame>

          {/* 7. Profile */}
          <PhoneFrame label="My Profile">
            <div className="relative overflow-hidden bg-deep pb-5 text-cream">
              <PhoneStatus />
              <div className="flex items-center gap-2 px-4 pb-2">
                <span className="rounded border border-cream/30 px-2 py-0.5 text-[10px]">←</span>
                <h3 className="flex-1 text-center font-display text-[14px] font-extrabold">My Profile</h3>
              </div>
              <div className="mt-1 flex items-center gap-3 px-4">
                <span className="relative">
                  <Avatar alt="Daniel Bekele" size={56} src={IMG.avatarCustomer} ring />
                  <span className="absolute -bottom-0.5 -right-0.5 grid h-4 w-4 place-items-center rounded-full bg-gold text-[8px] text-deep">✎</span>
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-bold">Daniel Bekele</p>
                  <p className="flex items-center gap-1 truncate text-[9.5px] text-cream/70"><Mail className="h-2.5 w-2.5" /> daniel.bekele@email.com</p>
                  <p className="flex items-center gap-1 text-[9.5px] text-cream/70"><Phone className="h-2.5 w-2.5" /> +251 91 234 5678</p>
                </div>
                <ChevronRight className="h-4 w-4 text-cream/60" />
              </div>
              <svg aria-hidden="true" className="absolute inset-x-0 bottom-0 h-5 w-full" preserveAspectRatio="none" viewBox="0 0 100 20">
                <path d="M0 16 C 30 0, 70 24, 100 6 L 100 20 L 0 20 Z" fill="#f7f6f2" />
                <path d="M0 18 C 30 4, 70 26, 100 10" fill="none" stroke="#d6a441" strokeWidth="1.4" />
              </svg>
            </div>
            <ul className="mx-3 mt-2 divide-y divide-line rounded-2xl border border-line bg-white shadow-card">
              {profileMenu.map(({ label, icon: Icon, meta }) => (
                <li className="flex items-center gap-2.5 px-3 py-2.5" key={label}>
                  <Icon className="h-3.5 w-3.5 text-primary" />
                  <span className="flex-1 text-[11px] font-semibold">{label}</span>
                  {meta && <span className="text-[9.5px] text-muted">{meta}</span>}
                  <ChevronRight className="h-3 w-3 text-muted" />
                </li>
              ))}
              <li className="flex items-center gap-2.5 px-3 py-2.5 text-danger">
                <LogOut className="h-3.5 w-3.5" />
                <span className="flex-1 text-[11px] font-semibold">Log Out</span>
                <ChevronRight className="h-3 w-3" />
              </li>
            </ul>
            <PhoneNav active="Account" />
          </PhoneFrame>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-white p-5 shadow-card">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-goldsoft text-golddeep">
            <Star className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-[15px] font-bold">Also included in the mobile app</p>
            <p className="text-[12.5px] text-muted">
              Tenant lease payments, maintenance requests, landlord chat and rental intelligence tools.
            </p>
          </div>
          <Link className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream" href="/mobile/tenant">
            View tenant screens <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
