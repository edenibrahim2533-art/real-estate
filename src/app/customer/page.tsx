import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  Bell,
  CalendarDays,
  Check,
  Clock,
  Handshake,
  Heart,
  MessageSquare,
  Phone,
  Star,
  Users,
  Video,
  Wallet,
} from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageBreadcrumbs } from "@/components/ee/page-header"
import { Avatar, Card, IconBox, Metric, Panel, Pill } from "@/components/ee/ui"
import { IMG, etb } from "@/lib/ee-data"
import {
  customerFavorites,
  customerLeads,
  customerMessagesPreview,
  customerOffer,
  customerTransactions,
  customerViewings,
} from "@/lib/customer-data"

export const metadata: Metadata = {
  title: "My Dashboard | EthioEstate Customer Portal",
  description: "Overview of your favorites, viewings, negotiations, reservations and transactions.",
}

const modules = [
  { label: "Favorites", href: "/customer/favorites", icon: Heart, meta: "12 saved homes" },
  { label: "My Leads", href: "/customer/leads", icon: Users, meta: "6 active leads" },
  { label: "Viewings & Appointments", href: "/customer/viewings", icon: CalendarDays, meta: "3 upcoming" },
  { label: "Offers & Negotiation", href: "/customer/offers", icon: Handshake, meta: "2 open offers" },
  { label: "Reservations", href: "/customer/reservations", icon: Wallet, meta: "1 confirmed" },
  { label: "Contracts", href: "/customer/contracts", icon: Check, meta: "E-sign ready" },
  { label: "Transactions", href: "/customer/transactions", icon: Wallet, meta: "4 payments" },
  { label: "Live Video Co-Touring", href: "/customer/cotour", icon: Video, meta: "Start a tour" },
]

export default function CustomerDashboardPage() {
  const viewing = customerViewings[0]
  const lead = customerLeads[0]

  return (
    <PortalShell portal="customer">
      <PageBreadcrumbs portal="customer" />
      <section className="relative mb-5 mt-3 overflow-hidden rounded-2xl text-cream">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt="" className="absolute inset-0 h-full w-full object-cover" src={IMG.hero} />
        <div className="absolute inset-0 bg-gradient-to-r from-forest via-forest/85 to-forest/25" />
        <div className="relative flex flex-wrap items-end justify-between gap-4 p-6">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-gold">Welcome to</p>
            <h1 className="mt-1 font-display text-[34px] font-extrabold leading-tight">EthioEstate</h1>
            <p className="mt-1.5 max-w-md text-[13.5px] leading-6 text-cream/80">
              Find, view and secure your next property anywhere in Ethiopia.
            </p>
          </div>
          <Link
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-gold px-4 text-[13px] font-bold text-deep transition hover:bg-[#e2b053]"
            href="/search"
          >
            Search properties <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
        <Metric icon={<Heart className="h-5 w-5" />} label="Favorites" tone="red" value="12" />
        <Metric icon={<Users className="h-5 w-5" />} label="Active Leads" tone="green" value={customerLeads.length} />
        <Metric icon={<CalendarDays className="h-5 w-5" />} label="Viewings" tone="gold" value={customerViewings.length} />
        <Metric icon={<Handshake className="h-5 w-5" />} label="Negotiations" tone="gold" value="2" />
        <Metric icon={<Wallet className="h-5 w-5" />} label="Reservation" tone="green" value="1" />
        <Metric icon={<Wallet className="h-5 w-5" />} label="Transactions" tone="green" value={customerTransactions.length} />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="grid gap-5 lg:grid-cols-2">
          <Panel
            action={<Link className="text-[12px] font-semibold text-primary" href="/customer/viewings">View all →</Link>}
            icon={<CalendarDays className="h-4 w-4 text-primary" />}
            title="Upcoming Viewing"
          >
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt={viewing.title} className="h-36 w-full rounded-xl object-cover" src={IMG.apartment} />
              <div className="mt-3 min-w-0">
                <p className="font-display text-[16px] font-extrabold">{viewing.title}</p>
                <p className="text-[12px] text-muted">{viewing.location}</p>
                <ul className="mt-2 space-y-1 text-[12px] text-foreground/80">
                  <li className="flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5 text-muted" /> {viewing.date}</li>
                  <li className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-muted" /> {viewing.time}</li>
                </ul>
                <div className="mt-2 flex items-center gap-2">
                  <Avatar alt={viewing.agent} size={28} src={viewing.agentAvatar} ring={false} />
                  <span>
                    <span className="block text-[12px] font-bold">{viewing.agent}</span>
                    <span className="block text-[10.5px] text-ok">Verified Agent</span>
                  </span>
                </div>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <Link className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary text-[12.5px] font-bold text-cream" href="/customer/cotour">
                <Video className="h-4 w-4" /> Join video tour
              </Link>
              <Link className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-line text-[12.5px] font-bold" href="/customer/viewings">
                <CalendarDays className="h-4 w-4" /> Reschedule
              </Link>
            </div>
          </Panel>

          <Panel
            action={<Link className="text-[12px] font-semibold text-primary" href="/customer/offers">View all →</Link>}
            icon={<Handshake className="h-4 w-4 text-primary" />}
            title="Active Negotiation"
          >
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt={customerOffer.title} className="h-36 w-full rounded-xl object-cover" src={customerOffer.image} />
              <div className="mt-3 min-w-0">
                <p className="font-display text-[16px] font-extrabold">{customerOffer.title}</p>
                <p className="text-[12px] text-muted">{customerOffer.location}</p>
                <dl className="mt-2 space-y-1 text-[12px]">
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">Your offer:</dt>
                    <dd className="font-bold whitespace-nowrap">{etb(customerOffer.yourOffer)}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">Seller counter:</dt>
                    <dd className="font-bold whitespace-nowrap">{etb(customerOffer.sellerCounter)}</dd>
                  </div>
                </dl>
                <Pill className="mt-2" tone="gold">{customerOffer.status}</Pill>
              </div>
            </div>
            <ol className="mt-4 grid grid-cols-4 gap-1 text-center text-[10.5px] font-semibold">
              {customerOffer.steps.map((step, index) => (
                <li key={step}>
                  <span className={`mx-auto grid h-6 w-6 place-items-center rounded-full text-[10px] ${index < 2 ? "bg-ok text-white" : "bg-surface text-muted ring-1 ring-line"}`}>
                    {index < 2 ? <Check className="h-3 w-3" /> : index + 1}
                  </span>
                  <p className="mt-1 text-foreground/80">{step}</p>
                </li>
              ))}
            </ol>
            <Link className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-primary text-[12.5px] font-bold text-cream" href="/customer/offers">
              Continue negotiation
            </Link>
          </Panel>
        </div>

        <Panel action={<Link className="text-[12px] font-semibold text-primary" href="/customer/favorites">All {customerFavorites.length + 8} →</Link>} icon={<Heart className="h-4 w-4 text-danger" />} title="Recent Favorites">
          <ul className="grid gap-3 sm:grid-cols-2">
            {customerFavorites.slice(0, 2).map((item) => (
              <li className="overflow-hidden rounded-xl border border-line" key={item.slug}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img alt={item.title} className="h-24 w-full object-cover" src={item.image} />
                <div className="p-2.5">
                  <p className="truncate text-[12.5px] font-bold">{item.title}</p>
                  <p className="truncate text-[11px] text-muted">{item.location}</p>
                  <p className="text-[11.5px] font-bold text-primary">{item.price}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-4">
            {modules.slice(0, 4).map(({ label, href, icon: Icon, meta }) => (
              <Link className="flex items-center gap-3 rounded-xl px-1 py-2 text-[12.5px] hover:bg-surface/70" href={href} key={href}>
                <IconBox className="h-8 w-8"><Icon className="h-4 w-4" /></IconBox>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{label}</span>
                  <span className="block text-[11px] text-muted">{meta}</span>
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-muted" />
              </Link>
            ))}
          </div>
        </Panel>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Panel action={<Link className="text-[12px] font-semibold text-primary" href="/customer/leads">All leads →</Link>} title="Lead Follow-up">
          <ul className="divide-y divide-line text-[12px]">
            {customerLeads.slice(0, 3).map((item) => (
              <li className="flex items-center gap-2 py-2.5" key={item.id}>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{item.id} – {item.property}</span>
                  <span className="block text-[11px] text-muted">Next follow-up: {item.next}</span>
                </span>
                <Pill tone={item.tone}>{item.status}</Pill>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel action={<Link className="text-[12px] font-semibold text-primary" href="/customer/transactions">All →</Link>} title="Transactions">
          <ul className="divide-y divide-line text-[12px]">
            {customerTransactions.slice(0, 3).map((item) => (
              <li className="flex items-center gap-2 py-2.5" key={item.label}>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{item.label}</span>
                  <span className="block text-[11px] text-muted">{item.date}</span>
                </span>
                <span className="font-bold whitespace-nowrap">{etb(item.amount)}</span>
                <Pill tone={item.tone}>{item.status}</Pill>
              </li>
            ))}
          </ul>
        </Panel>

        <div className="space-y-5">
          <Panel action={<Link className="text-[12px] font-semibold text-primary" href="/messages">Inbox →</Link>} icon={<Phone className="h-4 w-4 text-primary" />} title="Messages & Calls">
            <ul className="space-y-3">
              {customerMessagesPreview.map((item) => (
                <li className="flex items-start gap-3" key={item.name}>
                  <Avatar alt={item.name} size={36} src={item.avatar} ring={false} />
                  <div className="min-w-0 flex-1">
                    <p className="text-[12.5px] font-bold">{item.role} – {item.name}</p>
                    <p className="truncate text-[11.5px] text-muted">{item.preview}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10.5px] text-muted">{item.time}</p>
                    {item.unread > 0 && (
                      <span className="mt-1 inline-grid h-5 w-5 place-items-center rounded-full bg-ok text-[10px] font-bold text-white">{item.unread}</span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            <Link className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-line text-[12px] font-semibold" href="/messages">
              <MessageSquare className="h-4 w-4" /> Open inbox
            </Link>
          </Panel>
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {modules.slice(4).map(({ label, href, icon: Icon, meta }) => (
          <Link
            className="group flex items-center gap-3 rounded-2xl border border-line bg-card p-4 shadow-card transition hover:-translate-y-0.5 hover:border-primary/40"
            href={href}
            key={href}
          >
            <IconBox><Icon className="h-5 w-5" /></IconBox>
            <span className="min-w-0 flex-1">
              <span className="block font-display text-[14px] font-bold">{label}</span>
              <span className="block text-[11.5px] text-muted">{meta}</span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-primary transition group-hover:translate-x-0.5" />
          </Link>
        ))}
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <Card className="flex flex-wrap items-center gap-3 p-4">
          <Bell className="h-5 w-5 shrink-0 text-primary" />
          <p className="min-w-0 flex-1 text-[12.5px] text-foreground/80">
            You have <span className="font-bold">8 unread notifications</span>, including 2 viewing confirmations and 1 price change.
          </p>
          <Link className="inline-flex h-10 items-center rounded-xl border border-line px-4 text-[12px] font-semibold" href="/customer/notifications">
            View notifications
          </Link>
        </Card>
        <Card className="flex flex-wrap items-center gap-3 p-4">
          <Star className="h-5 w-5 shrink-0 text-golddeep" />
          <p className="min-w-0 flex-1 text-[12.5px] text-foreground/80">
            Your last review was <span className="font-bold">Bole Skyline Residence · 5.0</span>.
          </p>
          <Link className="inline-flex h-10 items-center rounded-xl border border-line px-4 text-[12px] font-semibold" href="/customer/reviews">
            Reviews &amp; ratings
          </Link>
        </Card>
      </div>
    </PortalShell>
  )
}
