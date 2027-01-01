"use client"

import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  BedDouble,
  Building2,
  House,
  Layers,
  Map,
  MapPin,
  Ruler,
  Store,
  Trees,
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
  { labelKey: "typeApartment", href: "/search?propertyType=apartment", icon: Building2 },
  { labelKey: "typeHouse", href: "/search?propertyType=house", icon: House },
  { labelKey: "typeVilla", href: "/search?propertyType=villa", icon: Trees },
  { labelKey: "typeCommercial", href: "/search?propertyType=commercial", icon: Store },
  { labelKey: "typeLand", href: "/search?propertyType=land", icon: Layers },
  { labelKey: "navProjects", href: "/projects", icon: Map },
]

export function HomeLanding({
  listings,
  projects,
  agents,
  stats,
}: {
  listings: Listing[]
  projects: ProjectCard[]
  agents: PublicAgent[]
  stats: HomeStats
}) {
  const { t } = useTranslation()
  const statItems = [
    { value: stats.properties.toLocaleString("en-US"), labelKey: "homeStatProperties" },
    { value: stats.agents.toLocaleString("en-US"), labelKey: "homeStatAgents" },
    { value: stats.projects.toLocaleString("en-US"), labelKey: "homeStatProjects" },
  ]
  const featuredProject = projects[0]

  return (
    <>
      <SiteHeader />
      <main>
        <section className="mx-auto max-w-[1400px] px-4 pb-2 pt-8 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h1 className="font-display text-[26px] leading-tight text-foreground sm:text-[34px]">
                {t("homeTitleLine1")} <span className="italic text-primary">{t("homeTitleLine2")}</span>
              </h1>
              <p className="mt-2 max-w-xl text-[13.5px] leading-6 text-muted">{t("homeSubtitle")}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link className="ee-btn ee-btn-primary h-10 px-4 text-[13px]" href="/search">
                {t("homeHeroCta")}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link className="ee-btn ee-btn-ghost h-10 px-4 text-[13px]" href="/owner/add-property">
                {t("homeListProperty")}
              </Link>
            </div>
          </div>

          <dl className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-2 border-y border-line/70 py-3">
            {statItems.map((stat) => (
              <div className="flex items-baseline gap-2" key={stat.labelKey}>
                <dd className="tnum font-display text-[20px] leading-none text-primary">{stat.value}</dd>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">{t(stat.labelKey)}</dt>
              </div>
            ))}
          </dl>
        </section>

        <section aria-label={t("mapPageTitle")} className="mx-auto max-w-[1360px] px-4 pt-4 sm:px-6 lg:px-8">
          <MarketplaceSearch />
        </section>

        <section aria-label={t("homeCategoriesTitle")} className="mx-auto max-w-[1400px] px-4 pt-8 sm:px-6 lg:px-8">
          <h2 className="font-display text-[18px] leading-tight text-foreground sm:text-[20px]">{t("homeCategoriesTitle")}</h2>
          <ul className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-6">
            {categories.map((item) => {
              const Icon = item.icon
              return (
                <li key={item.labelKey}>
                  <Link
                    className="flex flex-col items-center gap-2 rounded-2xl border border-line bg-card px-3 py-4 text-center transition hover:border-primary/40 hover:shadow-card"
                    href={item.href}
                  >
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-brandsoft text-primary">
                      <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                    </span>
                    <span className="text-[12.5px] font-semibold text-foreground">{t(item.labelKey)}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>

        <section className="mx-auto max-w-[1400px] px-4 pt-10 sm:px-6 lg:px-8" id="featured">
          <FeaturedListings listings={listings} />
        </section>

        <section className="mx-auto grid max-w-[1400px] gap-8 px-4 pt-10 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:px-8">
          <div>
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2 className="font-display text-[18px] leading-tight text-foreground sm:text-[20px]">
                {t("homeProjectsTitle")}
              </h2>
              <Link
                className="ee-link inline-flex shrink-0 items-center gap-1.5 text-[12.5px] font-semibold text-primary transition-colors hover:text-deep"
                href="/projects"
              >
                {t("homeViewAll")} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {featuredProject ? (
              <>
                <article className="group overflow-hidden rounded-2xl border border-line bg-card transition hover:shadow-card">
                  <div className="grid sm:grid-cols-[minmax(0,220px)_1fr]">
                    <div className="relative min-h-[180px] overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        alt={featuredProject.name}
                        className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        src={featuredProject.image ?? IMG.apartment}
                      />
                      <span className="absolute left-3 top-3 inline-flex items-center rounded-full ee-bg-gold px-2.5 py-1 text-[10.5px] font-bold text-[#2a1c05]">
                        {t(PROJECT_STATUS_KEYS[featuredProject.status] ?? "prStatus")}
                      </span>
                    </div>
                    <div className="flex flex-col p-4">
                      <h3 className="font-display text-[16px] leading-tight text-foreground">{featuredProject.name}</h3>
                      <p className="mt-1 flex items-center gap-1 text-[12px] text-muted">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> {featuredProject.locationLabel}
                      </p>
                      <p className="tnum mt-2 font-display text-[17px] text-primary">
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
                          className="ee-btn ee-btn-primary ml-auto flex h-9 w-fit px-3.5 text-[12.5px]"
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
              <h2 className="font-display text-[18px] leading-tight text-foreground sm:text-[20px]">
                {t("homeAgentsTitle")}
              </h2>
              <Link
                className="ee-link inline-flex shrink-0 items-center gap-1.5 text-[12.5px] font-semibold text-primary transition-colors hover:text-deep"
                href="/agents"
              >
                {t("homeViewAll")} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {agents.length > 0 ? (
              <ul className="grid gap-3 sm:grid-cols-3">
                {agents.map((agent) => (
                  <li className="rounded-2xl border border-line bg-card p-4 text-center" key={agent.id}>
                    <div className="relative mx-auto w-fit">
                      <Avatar alt={agent.name} className="mx-auto ring-2 ring-brandsoft" size={56} src={agent.avatar} ring={false} />
                      <span className="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full bg-card">
                        <BadgeCheck className="h-4 w-4 text-primary" aria-hidden="true" />
                      </span>
                    </div>
                    <p className="mt-3 truncate font-display text-[13.5px] font-bold text-foreground">{agent.name}</p>
                    <p className="truncate text-[11.5px] text-muted">{agent.agency}</p>
                    <Link className="ee-btn ee-btn-ghost mt-3 h-9 w-full text-[12px]" href={`/agents/${agent.id}`}>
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
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-brandsoft/60 px-4 py-3.5">
            <p className="font-display text-[16px] text-foreground">{t("homeOwnerTitle")}</p>
            <Link className="ee-btn ee-btn-primary h-9 px-4 text-[12.5px]" href="/owner/add-property">
              {t("homeListProperty")}
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
