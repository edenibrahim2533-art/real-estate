import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  BedDouble,
  Building2,
  Check,
  Coins,
  CreditCard,
  FileText,
  MapPin,
  Ruler,
  ShieldCheck,
  Star,
  Users,
} from "lucide-react"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { MarketplaceSearch } from "@/components/ee/marketplace-search"
import { FeaturedListings } from "@/components/ee/featured-listings"
import { listPublishedListings } from "@/lib/catalogue"
import { Avatar, Pill } from "@/components/ee/ui"
import { IMG, etb, featuredAgents, projects, trustItems } from "@/lib/ee-data"

const stats = [
  { value: "12,842", label: "Properties" },
  { value: "1,286", label: "Agents" },
  { value: "147", label: "Projects" },
  { value: "Addis Ababa", label: "& Major Cities" },
]

const trustIcons = [ShieldCheck, Users, BadgeCheck, CreditCard, FileText, Coins]
const featuredProject = projects[0]

export default async function HomePage() {
  const listings = await listPublishedListings()
  return (
    <>
      <SiteHeader />
      <main>
        <section className="relative isolate overflow-hidden text-cream">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt="Addis Ababa skyline at dusk with modern residential towers"
            className="absolute inset-0 -z-10 h-full w-full object-cover"
            src={IMG.hero}
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-forest via-forest/92 to-forest/25" />

          <div className="mx-auto max-w-[1400px] px-4 pb-40 pt-10 sm:px-6 lg:px-8 lg:pb-48 lg:pt-14">
            <div className="max-w-2xl">
              <span className="mb-4 inline-block h-[3px] w-14 rounded-full bg-gold" aria-hidden="true" />
              <p className="text-[13px] font-semibold uppercase tracking-[0.2em] text-gold">
                Find, Rent or Invest in
              </p>
              <h1 className="mt-3 font-display text-[40px] font-extrabold leading-[1.05] sm:text-[52px] lg:text-[58px]">
                Premium Properties
                <br />
                <span className="text-gold">Across Ethiopia</span>
              </h1>
              <p className="mt-5 max-w-xl text-[15px] leading-7 text-cream/80">
                Verified listings, trusted agents, 3D tours and secure transactions for homes, offices and
                investment properties.
              </p>
            </div>

            <dl className="mt-9 grid w-fit grid-cols-2 gap-x-10 gap-y-4 sm:grid-cols-4">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <dt className="order-2 text-[11px] uppercase tracking-wide text-cream/60">{stat.label}</dt>
                  <dd className="font-display text-[22px] font-extrabold text-cream">{stat.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section aria-label="Search properties" className="relative z-10 mx-auto -mt-32 max-w-[1360px] px-4 sm:px-6 lg:-mt-36 lg:px-8">
          <MarketplaceSearch />
        </section>

        <section aria-label="Why EthioEstate" className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8">
          <ul className="grid gap-x-6 gap-y-5 border-y border-line py-6 sm:grid-cols-2 lg:grid-cols-6">
            {trustItems.map((item, index) => {
              const Icon = trustIcons[index] ?? ShieldCheck
              return (
                <li className="flex items-center gap-3" key={item.title}>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-goldsoft text-golddeep">
                    <Icon className="h-[19px] w-[19px]" />
                  </span>
                  <span>
                    <span className="block text-[13px] font-bold text-foreground">{item.title}</span>
                    <span className="block text-[11.5px] text-muted">{item.body}</span>
                  </span>
                </li>
              )
            })}
          </ul>
        </section>

        <section className="mx-auto max-w-[1400px] px-4 pb-14 sm:px-6 lg:px-8" id="featured">
          <FeaturedListings listings={listings} />
        </section>

        <section className="mx-auto grid max-w-[1400px] gap-8 px-4 pb-16 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:px-8">
          <div>
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-[24px] font-extrabold text-foreground">
                  Off-Plan Projects (Developments)
                </h2>
                <p className="mt-1 text-[13px] text-muted">Flexible payment plans from verified developers.</p>
              </div>
              <Link className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-primary hover:text-deep" href="/projects">
                View All <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <article className="grid overflow-hidden rounded-2xl border border-line bg-white shadow-card sm:grid-cols-[minmax(0,240px)_1fr]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt={featuredProject.name} className="h-full min-h-[210px] w-full object-cover" src={featuredProject.image} />
              <div className="p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-[19px] font-extrabold text-foreground">{featuredProject.name}</h3>
                  <Pill tone="gold">{featuredProject.status}</Pill>
                </div>
                <p className="mt-1.5 flex items-center gap-1 text-[12.5px] text-muted">
                  <MapPin className="h-3.5 w-3.5" /> {featuredProject.location}
                </p>
                <p className="mt-3 font-display text-[20px] font-extrabold text-primary">
                  From {etb(featuredProject.priceFrom)}
                </p>
                <ul className="mt-3 grid gap-1.5 text-[12.5px] text-foreground/80">
                  {["Flexible Payment Plan", "Construction Guarantee", "Verified Developer", "High Investment Return"].map((point) => (
                    <li className="flex items-center gap-2" key={point}>
                      <Check className="h-3.5 w-3.5 text-ok" /> {point}
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex flex-wrap items-center gap-4">
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-muted">
                    <BedDouble className="h-4 w-4" /> {featuredProject.beds}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-muted">
                    <Ruler className="h-4 w-4" /> {featuredProject.area}
                  </span>
                  <Link
                    className="ml-auto inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream transition hover:bg-deep"
                    href={`/projects/${featuredProject.slug}`}
                  >
                    View Project <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </article>

            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {projects.slice(1).map((project) => (
                <li key={project.slug}>
                  <Link
                    className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift"
                    href={`/projects/${project.slug}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img alt="" className="h-14 w-16 rounded-xl object-cover" src={project.image} />
                    <span className="min-w-0">
                      <span className="block truncate text-[13px] font-bold text-foreground">{project.name}</span>
                      <span className="block truncate text-[11.5px] text-muted">{project.location}</span>
                      <span className="block text-[12px] font-bold text-primary">From {etb(project.priceFrom)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-[24px] font-extrabold text-foreground">Trusted &amp; Verified Agents</h2>
                <p className="mt-1 text-[13px] text-muted">Licensed professionals with KYC-verified identities.</p>
              </div>
              <Link className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-primary hover:text-deep" href="/agents">
                View All <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <ul className="grid gap-4 sm:grid-cols-3">
              {featuredAgents.map((agent) => (
                <li className="rounded-2xl border border-line bg-white p-5 text-center shadow-card" key={agent.name}>
                  <Avatar alt={agent.name} className="mx-auto" size={64} src={agent.avatar} ring={false} />
                  <p className="mt-3 flex items-center justify-center gap-1 font-display text-[14px] font-bold text-foreground">
                    {agent.name}
                    <BadgeCheck className="h-4 w-4 text-ok" />
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-muted">{agent.title}</p>
                  <p className="mt-2 inline-flex items-center gap-1 text-[12px] font-semibold text-golddeep">
                    <Star className="h-3.5 w-3.5 fill-gold text-gold" /> {agent.rating}
                    <span className="font-normal text-muted">({agent.reviews} reviews)</span>
                  </p>
                  <Link
                    className="mt-4 inline-flex h-9 w-full items-center justify-center gap-2 rounded-xl border border-line text-[12.5px] font-semibold text-foreground transition hover:border-primary/40 hover:text-primary"
                    href="/messages"
                  >
                    Contact
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-5 overflow-hidden rounded-2xl bg-gradient-to-r from-deep to-forest p-5 text-cream">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-cream/10">
                  <Building2 className="h-5 w-5 text-gold" />
                </span>
                <div>
                  <p className="font-display text-[15px] font-bold">Own a property in Ethiopia?</p>
                  <p className="text-[12px] text-cream/70">List it with KYC &amp; Carta verification in minutes.</p>
                </div>
                <Link
                  className="ml-auto inline-flex h-10 items-center gap-2 rounded-xl bg-gold px-4 text-[12.5px] font-bold text-deep transition hover:bg-[#e2b053]"
                  href="/owner/add-property"
                >
                  List Property
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
