"use client"

import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  BedDouble,
  Building2,
  CreditCard,
  House,
  MapPin,
  Play,
  Ruler,
  ShieldCheck,
  Users,
} from "lucide-react"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { MarketplaceSearch } from "@/components/ee/marketplace-search"
import { FeaturedListings } from "@/components/ee/featured-listings"
import { Avatar } from "@/components/ee/ui"
import { IMG, etb, type Listing } from "@/lib/ee-data"
import { PROJECT_STATUS_KEYS, localizeBedroomsLabel } from "@/lib/project-view"
import type { ProjectCard } from "@/lib/project-view"
import type { PublicAgent } from "@/lib/directory-store"
import { useTranslation } from "@/i18n-context"

interface HomeStats {
  properties: number
  agents: number
  projects: number
}

const categories = [
  { labelKey: "typeApartment", href: "/search?propertyType=apartment", image: "/images/apartment.png" },
  { labelKey: "typeHouse", href: "/search?propertyType=house", image: "/images/townhouse.png" },
  { labelKey: "typeVilla", href: "/search?propertyType=villa", image: "/images/villa.png" },
  { labelKey: "typeCommercial", href: "/search?propertyType=commercial", image: "/images/office.png" },
  { labelKey: "typeLand", href: "/search?propertyType=land", image: "/images/land.png" },
  { labelKey: "navProjects", href: "/projects", image: "/images/tower.png" },
]

const trustItems = [
  { labelKey: "trustVerifiedTitle", icon: ShieldCheck },
  { labelKey: "trustAgentsTitle", icon: Users },
  { labelKey: "trustPaymentsTitle", icon: CreditCard },
]

export function HomeLanding({
  listings,
  projects,
  agents,
}: {
  listings: Listing[]
  projects: ProjectCard[]
  agents: PublicAgent[]
  stats: HomeStats
}) {
  const { t } = useTranslation()
  const featuredProject = projects[0]

  return (
    <>
      <SiteHeader />
      <main>
        <section className="relative isolate overflow-hidden bg-deep text-cream">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt={t("homeHeroImageAlt")}
            className="absolute inset-0 -z-20 h-full w-full object-cover"
            src={IMG.hero}
          />
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(95deg,rgba(4,45,34,0.96)_0%,rgba(6,78,59,0.88)_38%,rgba(6,78,59,0.35)_68%,rgba(6,78,59,0.05)_100%)]" />

          <div className="mx-auto max-w-[1400px] px-4 pb-24 pt-12 sm:px-6 sm:pb-28 sm:pt-16 lg:px-8 lg:pb-32 lg:pt-20">
            <div className="max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-gold-bright">{t("homeHeroEyebrow")}</p>
              <h1 className="mt-3 font-display text-[32px] leading-[1.08] text-white sm:text-[44px] lg:text-[52px]">
                {t("homeTitleLine1")}
                <br />
                {t("homeTitleLine2Prefix")} <span className="text-gold-bright">{t("homeTitleLine2")}</span>
              </h1>
              <p className="mt-4 max-w-lg text-[14px] leading-6 text-cream/85 sm:text-[15px]">{t("homeSubtitle")}</p>
              <ul className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-3">
                {trustItems.map((item) => {
                  const Icon = item.icon
                  return (
                    <li className="flex items-center gap-2 text-[13px] font-semibold text-white/95" key={item.labelKey}>
                      <Icon className="h-[18px] w-[18px] text-gold-bright" aria-hidden="true" />
                      {t(item.labelKey)}
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
        </section>

        <section aria-label={t("mapPageTitle")} className="relative z-10 mx-auto -mt-14 max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <MarketplaceSearch />
        </section>

        <nav aria-label={t("myAccount")} className="no-scrollbar mx-auto mt-4 flex max-w-[1200px] gap-2 overflow-x-auto px-4 sm:px-6 lg:px-8">
          {[
            { href: "/saved", labelKey: "savedTitle" },
            { href: "/customer/notifications", labelKey: "notifications" },
            { href: "/messages", labelKey: "quickMessages" },
            { href: "/dashboard", labelKey: "myAccount" },
          ].map((link) => (
            <Link
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-line bg-card px-3.5 text-[12px] font-semibold text-foreground transition hover:border-primary/40 hover:text-primary"
              href={link.href}
              key={link.href}
            >
              {t(link.labelKey)}
            </Link>
          ))}
        </nav>

        <section aria-label={t("homeCategoriesTitle")} className="mx-auto max-w-[1400px] px-4 pt-10 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-[20px] leading-tight text-foreground sm:text-[24px]">{t("homeCategoriesTitle")}</h2>
            <Link className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-primary hover:text-deep" href="/search">
              {t("homeViewAll")} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {categories.map((item) => (
              <li key={item.labelKey}>
                <Link
                  className="group relative block h-[132px] overflow-hidden rounded-xl border border-line bg-card transition hover:shadow-card sm:h-[150px]"
                  href={item.href}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    src={item.image}
                  />
                  <span className="absolute inset-x-0 bottom-0 flex items-center gap-2 bg-deep/85 px-3 py-2.5 text-[13px] font-semibold text-cream backdrop-blur-sm">
                    <Building2 className="h-4 w-4 text-gold-bright" aria-hidden="true" />
                    {t(item.labelKey)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="mx-auto max-w-[1400px] px-4 pt-10 sm:px-6 lg:px-8" id="featured">
          <FeaturedListings listings={listings} />
        </section>

        <section className="mx-auto grid max-w-[1400px] gap-8 px-4 pt-10 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:px-8">
          <div>
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2 className="font-display text-[20px] leading-tight text-foreground sm:text-[24px]">{t("homeProjectsTitle")}</h2>
              <Link
                className="inline-flex shrink-0 items-center gap-1.5 text-[13px] font-semibold text-primary hover:text-deep"
                href="/projects"
              >
                {t("homeViewAll")} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {featuredProject ? (
              <>
                <article className="group overflow-hidden rounded-2xl border border-line bg-card transition hover:shadow-card">
                  <div className="grid sm:grid-cols-[minmax(0,240px)_1fr]">
                    <div className="relative min-h-[190px] overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        alt={featuredProject.name}
                        className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        src={featuredProject.image ?? IMG.apartment}
                      />
                      <span className="absolute left-3 top-3 inline-flex items-center rounded-full bg-gold px-2.5 py-1 text-[10.5px] font-bold text-[#17211d]">
                        {t(PROJECT_STATUS_KEYS[featuredProject.status] ?? "prStatus")}
                      </span>
                      <span className="absolute bottom-3 left-3 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-primary shadow-soft">
                        <Play className="h-4 w-4 translate-x-[1px]" aria-hidden="true" />
                      </span>
                    </div>
                    <div className="flex flex-col p-4">
                      <h3 className="font-display text-[18px] leading-tight text-foreground">{featuredProject.name}</h3>
                      <p className="mt-1 flex items-center gap-1 text-[12.5px] text-muted">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> {featuredProject.locationLabel}
                      </p>
                      <p className="tnum mt-2 font-display text-[18px] font-semibold text-primary">
                        {t("homeFromPrice", { price: etb(featuredProject.priceFromEtb) })}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-[12px] font-semibold text-foreground/80">
                        <span className="inline-flex items-center gap-1.5">
                          <BedDouble className="h-4 w-4 text-muted" aria-hidden="true" />
                          {localizeBedroomsLabel(featuredProject.bedroomsLabel, t)}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Ruler className="h-4 w-4 text-muted" aria-hidden="true" /> {featuredProject.areaLabel}
                        </span>
                      </div>
                      <div className="mt-auto pt-4">
                        <Link
                          className="ee-btn ee-btn-primary ml-auto flex h-9 w-fit px-4 text-[12.5px]"
                          href={`/projects/${featuredProject.slug}`}
                        >
                          {t("homeViewProject")} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>

                {projects.length > 1 && (
                  <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                    {projects.slice(1, 3).map((project) => (
                      <li key={project.slug}>
                        <Link
                          className="group flex items-center gap-3 rounded-xl border border-line bg-card p-2.5 transition hover:border-primary/40"
                          href={`/projects/${project.slug}`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img alt="" className="h-14 w-16 rounded-lg object-cover" src={project.image ?? IMG.apartment} />
                          <span className="min-w-0">
                            <span className="block truncate text-[13px] font-bold text-foreground group-hover:text-primary">
                              {project.name}
                            </span>
                            <span className="block truncate text-[11.5px] text-muted">{project.locationLabel}</span>
                            <span className="tnum block text-[12px] font-bold text-primary">
                              {t("homeFromPrice", { price: etb(project.priceFromEtb) })}
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            ) : (
              <p className="rounded-xl border border-dashed border-line bg-card p-6 text-center text-[13px] text-muted">
                {t("featuredEmpty")}
              </p>
            )}
          </div>

          <div>
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2 className="font-display text-[20px] leading-tight text-foreground sm:text-[24px]">{t("homeAgentsTitle")}</h2>
              <Link
                className="inline-flex shrink-0 items-center gap-1.5 text-[13px] font-semibold text-primary hover:text-deep"
                href="/agents"
              >
                {t("homeViewAll")} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {agents.length > 0 ? (
              <ul className="grid gap-3 sm:grid-cols-3">
                {agents.map((agent) => (
                  <li className="rounded-2xl border border-line bg-card p-4 text-center transition hover:shadow-card" key={agent.id}>
                    <div className="relative mx-auto w-fit">
                      <Avatar alt={agent.name} className="mx-auto ring-2 ring-brandsoft" size={64} src={agent.avatar} ring={false} />
                      <span className="absolute -bottom-0.5 -right-0.5 grid h-5 w-5 place-items-center rounded-full bg-primary text-white">
                        <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>
                    <p className="mt-3 truncate font-display text-[14px] font-bold text-foreground">{agent.name}</p>
                    <p className="truncate text-[12px] text-muted">
                      {agent.agency === "Independent agent" ? t("independentAgent") : agent.agency}
                    </p>
                    <Link className="ee-btn ee-btn-ghost mt-3 h-9 w-full rounded-full text-[12px]" href={`/agents/${agent.id}`}>
                      {t("agentsViewProfile")}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-xl border border-dashed border-line bg-card p-6 text-center text-[13px] text-muted">
                {t("agentsEmptyTitle")}
              </p>
            )}
          </div>
        </section>

        <section className="mx-auto max-w-[1400px] px-4 pt-10 sm:px-6 lg:px-8">
          <div className="relative isolate overflow-hidden rounded-2xl bg-deep px-5 py-5 text-cream sm:px-8 sm:py-6">
            <div className="flex flex-wrap items-center gap-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/10 text-gold-bright">
                <House className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-[200px] flex-1">
                <p className="font-display text-[18px] leading-tight sm:text-[20px]">{t("homeOwnerTitle")}</p>
                <p className="mt-1 text-[12.5px] text-cream/75">{t("homeOwnerBody")}</p>
              </div>
              <Link className="ee-btn ee-btn-gold h-10 px-5 text-[13px]" href="/owner/add-property">
                {t("homeListProperty")}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
