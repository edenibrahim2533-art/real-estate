import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Bath,
  Bell,
  BedDouble,
  CalendarDays,
  Check,
  ChevronRight,
  Database,
  Download,
  Eye,
  Filter,
  Home,
  MoreHorizontal,
  Pencil,
  Plus,
  Ruler,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  Wrench,
  X,
} from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { MarketplaceMap } from "@/components/ee/marketplace-map"
import { Avatar, Card, Metric, Panel, Pill } from "@/components/ee/ui"
import { IMG, moderationQueue } from "@/lib/ee-data"

export const metadata: Metadata = {
  title: "Property Moderation | EthioEstate Administration",
  description: "Review, verify and approve property listings before they go live on the marketplace.",
}

const statusTabs = ["All Listings (1,256)", "Pending Review (24)", "Approved (1,118)", "Rejected (67)", "Update Required (37)"]

const quickLinks = [
  { title: "Customer Dashboard", body: "View users, favorites & activity", href: "/customer", icon: Users },
  { title: "Inquiries & Viewings", body: "Manage requests and schedules", href: "/owner/intelligence", icon: CalendarDays },
  { title: "Notifications Center", body: "System, user and property alerts", href: "/admin/notifications", icon: Bell, badge: 12 },
  { title: "Roles & Permissions", body: "Manage access and user roles", href: "/admin/security", icon: ShieldCheck },
  { title: "Audit Logs", body: "Immutable activity records", href: "/admin/security", icon: Database },
  { title: "Backups", body: "Automated & manual backups", href: "/admin/security", icon: Sparkles },
]

export default function ModerationPage() {
  const selected = moderationQueue[0]

  return (
    <PortalShell active="Property Moderation" portal="admin">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[12px] text-muted">
            <Home className="h-3.5 w-3.5" />
            <Link className="hover:text-primary" href="/admin">Administration</Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link className="hover:text-primary" href="/admin/moderation">Properties</Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-medium text-foreground">Property Moderation</span>
          </nav>
          <h1 className="mt-1.5 font-display text-[28px] font-extrabold leading-tight">Property Moderation</h1>
          <p className="mt-1 text-[13px] text-muted">
            Review, verify and approve property listings before they go live on the marketplace.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-[13px] font-bold text-cream" href="/owner/add-property">
            <Plus className="h-4 w-4" /> Add Property
          </Link>
          <button className="inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-card px-4 text-[13px] font-semibold" type="button">
            Bulk Actions <ChevronRight className="h-4 w-4 rotate-90" />
          </button>
          <button className="inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-card px-4 text-[13px] font-semibold" type="button">
            <Download className="h-4 w-4" /> Export
          </button>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <Metric icon={<Home className="h-5 w-5" />} label="Total Listings" tone="green" value="1,256" />
        <Metric icon={<Wrench className="h-5 w-5" />} label="Pending Review" tone="gold" value="24" />
        <Metric icon={<Check className="h-5 w-5" />} label="Approved" tone="green" value="1,118" hint="89.0%" />
        <Metric icon={<X className="h-5 w-5" />} label="Rejected" tone="red" value="67" hint="5.3%" />
        <Metric icon={<BadgeCheck className="h-5 w-5" />} label="Require Update" tone="gold" value="37" hint="2.9%" />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_330px]">
        <div>
          <nav aria-label="Moderation queues" className="no-scrollbar flex gap-1 overflow-x-auto border-b border-line">
            {statusTabs.map((tab, index) => (
              <span
                className={`inline-flex h-11 shrink-0 items-center gap-2 border-b-2 px-3.5 text-[12.5px] font-semibold ${
                  index === 1 ? "border-primary text-primary" : "border-transparent text-muted"
                }`}
                key={tab}
              >
                {tab}
              </span>
            ))}
          </nav>

          <Card className="mt-4 p-3">
            <div className="flex flex-wrap items-center gap-2">
              {["All Locations", "All Property Types", "All Dates", "All Agents", "Verification"].map((filter) => (
                <span className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-card px-3 text-[12px] font-medium text-foreground/80" key={filter}>
                  {filter}
                  <ChevronRight className="h-3.5 w-3.5 rotate-90 text-muted" />
                </span>
              ))}
              <label className="flex h-9 min-w-[180px] flex-1 items-center gap-2 rounded-lg border border-line px-3">
                <Search className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                <span className="sr-only">Search by title, ID or owner</span>
                <input className="w-full bg-transparent text-[12px] outline-none" placeholder="Search by title, ID or owner..." />
              </label>
              <button aria-label="More filters" className="grid h-9 w-9 place-items-center rounded-lg border border-line text-muted" type="button">
                <Filter className="h-3.5 w-3.5" />
              </button>
            </div>
          </Card>

          <Card className="mt-3 overflow-hidden" id="listings">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[880px] text-left text-[12px]">
                <thead className="border-b border-line bg-surface/60 text-[10.5px] uppercase tracking-wide text-muted">
                  <tr>
                    <th className="px-4 py-3 font-semibold">
                      <span className="sr-only">Select</span>
                      <input aria-label="Select all listings" className="h-4 w-4 rounded border-line accent-[#14523c]" type="checkbox" />
                    </th>
                    <th className="px-2 py-3 font-semibold">Property</th>
                    <th className="px-2 py-3 font-semibold">Type</th>
                    <th className="px-2 py-3 font-semibold">Location</th>
                    <th className="px-2 py-3 font-semibold">Price</th>
                    <th className="px-2 py-3 font-semibold">Owner / Agent</th>
                    <th className="px-2 py-3 font-semibold">Verification</th>
                    <th className="px-2 py-3 font-semibold">Submitted</th>
                    <th className="px-2 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {moderationQueue.map((row, index) => (
                    <tr className={index === 0 ? "bg-brandsoft/40" : ""} key={row.id}>
                      <td className="px-4 py-3">
                        <input
                          aria-label={`Select ${row.title} ${row.id}`}
                          className="h-4 w-4 rounded border-line accent-[#14523c]"
                          defaultChecked={index === 0}
                          type="checkbox"
                        />
                      </td>
                      <td className="px-2 py-3">
                        <div className="flex items-center gap-2.5">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img alt="" className="h-11 w-14 rounded-lg object-cover" src={row.image} />
                          <div>
                            <p className="font-bold text-foreground">{row.title}</p>
                            <p className="text-[10.5px] text-muted">ID: {row.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-2 py-3">
                        <Pill tone={row.type === "Sale" ? "green" : "gold"}>{row.type}</Pill>
                      </td>
                      <td className="px-2 py-3 text-muted">{row.location}</td>
                      <td className="px-2 py-3 font-bold whitespace-nowrap">{row.price}</td>
                      <td className="px-2 py-3">
                        <div className="flex items-center gap-2">
                          <Avatar alt={row.owner} size={28} src={row.avatar} ring={false} />
                          <div>
                            <p className="font-semibold">{row.owner}</p>
                            <p className="text-[10.5px] text-muted">{row.ownerKind}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-2 py-3">
                        <div className="flex flex-wrap gap-1">
                          {row.verified.map((item) => (
                            <Pill key={item} tone="green">
                              {item} ✓
                            </Pill>
                          ))}
                        </div>
                      </td>
                      <td className="px-2 py-3 text-[11px] text-muted">{row.submitted}</td>
                      <td className="px-2 py-3">
                        <Pill tone="gold">{row.status}</Pill>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2 text-muted">
                          <Link aria-label={`Preview ${row.title}`} href="/properties/3-bedroom-apartment-bole">
                            <Eye className="h-4 w-4" />
                          </Link>
                          <Link aria-label={`Edit ${row.title}`} href="/owner/add-property">
                            <Pencil className="h-4 w-4" />
                          </Link>
                          <MoreHorizontal className="h-4 w-4" />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-[12px] text-muted">
              <p>Showing 1 – 5 of 24</p>
              <div className="flex items-center gap-1">
                <span className="grid h-7 w-7 place-items-center rounded-lg border border-line"><ArrowLeft className="h-3.5 w-3.5" /></span>
                {[1, 2, 3, 4, 5].map((page) => (
                  <span
                    className={`grid h-7 w-7 place-items-center rounded-lg font-semibold ${
                      page === 1 ? "bg-primary text-cream" : "border border-line"
                    }`}
                    key={page}
                  >
                    {page}
                  </span>
                ))}
                <span className="grid h-7 w-7 place-items-center rounded-lg border border-line"><ArrowRight className="h-3.5 w-3.5" /></span>
              </div>
              <span className="rounded-lg border border-line px-2.5 py-1">5 / page</span>
            </div>
          </Card>

          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {quickLinks.map(({ title, body, href, icon: Icon, badge }) => (
              <li key={title}>
                <Link
                  className="flex items-center gap-3 rounded-2xl border border-line bg-card p-3.5 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift"
                  href={href}
                >
                  <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-goldsoft text-golddeep">
                    <Icon className="h-4.5 w-4.5" />
                    {badge && (
                      <span className="absolute -right-1 -top-1 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-danger px-1 text-[9px] font-bold text-white">
                        {badge}
                      </span>
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[12.5px] font-bold text-foreground">{title}</span>
                    <span className="block truncate text-[11px] text-muted">{body}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <aside>
          <Card className="overflow-hidden xl:sticky xl:top-[84px]">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <p className="font-display text-[15px] font-extrabold">{selected.id}</p>
              <div className="flex items-center gap-2">
                <Pill tone="gold">Pending Review</Pill>
                <X className="h-4 w-4 text-muted" />
              </div>
            </div>
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt={`${selected.title} in ${selected.location}`} className="h-44 w-full object-cover" src={selected.image} />
              <span className="absolute bottom-3 right-3 rounded-full bg-black/65 px-3 py-1 text-[11px] font-semibold text-white">360°</span>
              <span className="absolute bottom-3 left-3 rounded-full bg-black/65 px-3 py-1 text-[11px] font-semibold text-white">1 / 12</span>
            </div>
            <div className="p-4">
              <h2 className="font-display text-[17px] font-extrabold leading-snug">3 Bedroom Apartment in Bole</h2>
              <p className="mt-1 text-[12px] text-muted">Bole, Addis Ababa</p>
              <p className="mt-2 font-display text-[22px] font-extrabold text-primary">ETB 18,500,000</p>
              <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[12px] text-foreground/80">
                <li className="inline-flex items-center gap-1.5"><BedDouble className="h-4 w-4 text-muted" /> 3 Beds</li>
                <li className="inline-flex items-center gap-1.5"><Bath className="h-4 w-4 text-muted" /> 2 Baths</li>
                <li className="inline-flex items-center gap-1.5"><Ruler className="h-4 w-4 text-muted" /> 150 m²</li>
                <li className="inline-flex items-center gap-1.5"><Home className="h-4 w-4 text-muted" /> 1 Parking</li>
              </ul>

              <p className="mt-4 text-[11.5px] font-bold uppercase tracking-wide text-muted">Verification Status</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <Pill tone="green">✓ KYC Verified</Pill>
                <Pill tone="green">✓ Carta Verified</Pill>
                <Pill tone="green">✓ No Duplicate</Pill>
              </div>

              <p className="mt-4 text-[11.5px] font-bold uppercase tracking-wide text-muted">Submitted By</p>
              <div className="mt-2 flex items-center gap-3">
                <Avatar alt="Abebe Kebede" size={40} src={IMG.avatarOwner} ring={false} />
                <div className="min-w-0">
                  <p className="text-[12.5px] font-bold">Abebe Kebede</p>
                  <p className="text-[11px] text-muted">Owner</p>
                </div>
                <span className="ml-auto text-[11px] text-muted">+251 91 123 4567</span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <button className="col-span-2 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary text-[13px] font-bold text-cream" type="button">
                  <Check className="h-4 w-4" /> Approve &amp; Publish
                </button>
                <button className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-danger/30 text-[12.5px] font-bold text-danger" type="button">
                  <X className="h-4 w-4" /> Reject
                </button>
                <button className="inline-flex h-10 items-center justify-center rounded-xl border border-line text-[12.5px] font-semibold" type="button">
                  Request Update
                </button>
                <button className="col-span-2 inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-line text-[12.5px] font-semibold" type="button">
                  <MoreHorizontal className="h-4 w-4" /> More Actions
                </button>
              </div>
            </div>
          </Card>
        </aside>
      </div>
    </PortalShell>
  )
}
