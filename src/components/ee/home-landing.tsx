"use client"

import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  BedDouble,
  Building2,
  Coins,
  CreditCard,
  FileText,
  MapPin,
  Ruler,
  ShieldCheck,
  Users,
} from "lucide-react"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { MarketplaceSearch } from "@/components/ee/marketplace-search"
import { FeaturedListings } from "@/components/ee/featured-listings"
import { Reveal } from "@/components/ee/reveal"
import { Avatar, IconBox } from "@/components/ee/ui"
import { IMG, etb, type Listing } from "@/lib/ee-data"
import { PROJECT_STATUS_KEYS, localizeBedroomsLabel } from "@/lib/project-view"
import type { ProjectCard } from "@/lib/project-view"
import type { PublicAgent } from "@/lib/directory-store"
import { cn } from "@/lib/utils"
import { useTranslation } from "@/i18n-context"

const trustKeys = [
  { titleKey: "trustVerifiedTitle", bodyKey: "trustVerifiedBody" },
  { titleKey: "trustAgentsTitle", bodyKey: "trustAgentsBody" },
  { titleKey: "trustKycTitle", bodyKey: "trustKycBody" },
  { titleKey: "trustPaymentsTitle", bodyKey: "trustPaymentsBody" },
  { titleKey: "trustContractsTitle", bodyKey: "trustContractsBody" },
  { titleKey: "trustCommissionTitle", bodyKey: "trustCommissionBody" },
]

const trustIcons = [ShieldCheck, Users, BadgeCheck, CreditCard, FileText, Coins]

interface HomeStats {
  properties: number
  agents: number
  projects: number
}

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
    { labelKey: "homeStatLocation", valueKey: "homeStatLocationValue" },
  ]
  const featuredProject = projects[0]

  return (
    <>
      <SiteHeader />
      <main>
        <section className="relative isolate overflow-hidden bg-forest text-cream">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt="Addis Ababa skyline at dusk with modern residential towers"
            className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
            src={IMG.hero}
          />
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(100deg,rgba(3,22,16,0.97)_0%,rgba(4,28,21,0.9)_30%,rgba(4,28,21,0.56)_58%,rgba(4,28,21,0.1)_100%)]" />
          <div className="absolute inset-x-0 bottom-0 -z-10 h-56 bg-gradient-to-t from-background via-background/55 to-transparent" />

          <div className="mx-auto max-w-[1400px] px-4 pb-28 pt-12 sm:px-6 lg:px-8 lg:pb-36 lg:pt-16">
            <div className="max-w-3xl">
              <p className="ee-kicker ee-kicker--light">{t("homeEyebrow")}</p>

              <h1 className="mt-3 font-display text-[28px] leading-[1.05] text-cream sm:text-[36px] lg:text-[44px]">
                {t("homeTitleLine1")}
                <br />
                <span className="ee-text-gradient italic">{t("homeTitleLine2")}</span>
              </h1>

              <p className="mt-4 max-w-lg text-[13px] leading-6 text-cream/70 sm:text-[14px]">
                {t("homeSubtitle")}
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Link className="ee-btn ee-btn-gold ee-sheen h-12 px-7 text-[14px]" href="/search">
                  {t("homeHeroCta")}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  className="ee-btn h-12 border border-cream/25 bg-cream/[0.05] px-7 text-[14px] text-cream backdrop-blur-md hover:border-gold-bright/60 hover:bg-cream/[0.1]"
                  href="/owner/add-property"
                >
                  {t("homeListProperty")}
                </Link>
              </div>

              <dl className="mt-8 grid w-full max-w-3xl grid-cols-2 gap-y-5 border-t border-cream/10 pt-6 sm:grid-cols-4">
                {statItems.map((stat, index) => (
                  <div
                    className={cn(
                      "px-1 sm:px-4 lg:px-6",
                      index > 0 && "sm:border-l sm:border-cream/10",
                      index === 0 && "sm:pl-0"
                    )}
                    key={stat.labelKey}
                  >
                    <dt className="text-[10px] font-semibold uppercase tracking-[0.2em] text-cream/45">
                      {t(stat.labelKey)}
                    </dt>
                    <dd
                      className={cn(
                        "tnum mt-2 whitespace-nowrap font-display leading-none text-cream",
                        stat.valueKey
                          ? "text-[18px] sm:text-[17px] lg:text-[22px]"
                          : "text-[24px] sm:text-[26px] lg:text-[30px]"
                      )}
                    >
                      {stat.valueKey ? t(stat.valueKey) : stat.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section
          aria-label="Search properties"
          className="relative z-10 mx-auto -mt-36 max-w-[1360px] px-4 sm:px-6 lg:-mt-40 lg:px-8"
        >
          <MarketplaceSearch />
        </section>

        <section aria-label="Why EthioEstate" className="mx-auto max-w-[1400px] px-4 pt-12 sm:px-6 lg:px-8">
          <Reveal>
            <div className="mb-7 flex items-center gap-5">
              <p className="ee-kicker shrink-0">{t("homeTrustEyebrow")}</p>
              <span aria-hidden="true" className="ee-hairline flex-1" />
            </div>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              {trustKeys.map((item, index) => {
                const Icon = trustIcons[index] ?? ShieldCheck
                return (
                  <li
                    className="group relative overflow-hidden rounded-[26px] ee-panel p-5 transition-all duration-500 hover:-translate-y-1.5 hover:shadow-lift"
                    key={item.titleKey}
                  >
                    <span
                      aria-hidden="true"
                      className="ee-hairline absolute inset-x-0 top-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                    />
                    <IconBox className="h-10 w-10 rounded-full" tone="gold">
                      <Icon className="h-[17px] w-[17px]" aria-hidden="true" />
                    </IconBox>
                    <p className="mt-4 font-display text-[15.5px] leading-snug text-foreground">{t(item.titleKey)}</p>
                    <p className="mt-1.5 text-[11.5px] leading-5 text-muted">{t(item.bodyKey)}</p>
                  </li>
                )
              })}
            </ul>
          </Reveal>
        </section>

        <section className="mx-auto max-w-[1400px] px-4 pt-12 sm:px-6 lg:px-8" id="featured">
          <FeaturedListings listings={listings} />
        </section>

        <section className="mx-auto grid max-w-[1400px] gap-6 px-4 pt-12 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-8 lg:px-8">
          <Reveal>
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <p className="ee-kicker">{t("homeProjectsEyebrow")}</p>
                <h2 className="mt-2 font-display text-[20px] leading-[1.1] text-foreground sm:text-[24px]">
                  {t("homeProjectsTitle")}
                </h2>
                <p className="mt-2 text-[13px] text-muted">{t("homeProjectsSubtitle")}</p>
              </div>
              <Link
                className="ee-link inline-flex shrink-0 items-center gap-1.5 text-[12.5px] font-semibold text-primary transition-colors hover:text-deep"
                href="/projects"
              >
                {t("homeViewAll")} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {featuredProject ? (
              <>
                <article className="group overflow-hidden rounded-[30px] ee-panel ee-lift">
                  <div className="grid sm:grid-cols-[minmax(0,250px)_1fr]">
                    <div className="relative min-h-[230px] overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        alt={featuredProject.name}
                        className="absolute inset-0 h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
                        src={featuredProject.image ?? IMG.apartment}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-forest/75 via-transparent to-transparent" />
                      <span className="absolute left-4 top-4 inline-flex items-center rounded-full ee-bg-gold px-3 py-1 text-[10.5px] font-bold text-[#2a1c05] shadow-gold">
                        {t(PROJECT_STATUS_KEYS[featuredProject.status] ?? "prStatus")}
                      </span>
                      <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 text-[11.5px] font-medium text-cream">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> {featuredProject.locationLabel}
                      </span>
                    </div>
                    <div className="flex flex-col p-6">
                      <h3 className="font-display text-[18px] leading-tight text-foreground">
                        {featuredProject.name}
                      </h3>
                      <p className="mt-1 text-[12.5px] text-muted">{featuredProject.developerName}</p>
                      <p className="tnum mt-1 font-display text-[18px] text-primary">
                        {t("homeFromPrice", { price: etb(featuredProject.priceFromEtb) })}
                      </p>
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-surface/80 px-3 py-1.5 text-[12px] font-semibold text-foreground/80">
                          <BedDouble className="h-4 w-4 text-muted" aria-hidden="true" /> {localizeBedroomsLabel(featuredProject.bedroomsLabel, t)}
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-surface/80 px-3 py-1.5 text-[12px] font-semibold text-foreground/80">
                          <Ruler className="h-4 w-4 text-muted" aria-hidden="true" /> {featuredProject.areaLabel}
                        </span>
                      </div>
                      <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
                        <Link
                          className="ee-btn ee-btn-primary ml-auto h-10 px-4 text-[12.5px]"
                          href={`/projects/${featuredProject.slug}`}
                        >
                          {t("homeViewProject")} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>

                {projects.length > 1 && (
                  <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                    {projects.slice(1, 3).map((project) => (
                      <li key={project.slug}>
                        <Link
                          className="group flex items-center gap-3.5 rounded-[24px] ee-panel p-3 transition duration-300 hover:-translate-y-0.5 hover:shadow-card"
                          href={`/projects/${project.slug}`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            alt=""
                            className="h-16 w-[72px] rounded-2xl object-cover"
                            src={project.image ?? IMG.apartment}
                          />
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
              <p className="rounded-[24px] border border-dashed border-line bg-card p-8 text-center text-[13px] text-muted">
                {t("featuredEmpty")}
              </p>
            )}
          </Reveal>

          <Reveal delay={120}>
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <p className="ee-kicker">{t("homeAgentsEyebrow")}</p>
                <h2 className="mt-2 font-display text-[20px] leading-[1.1] text-foreground sm:text-[24px]">
                  {t("homeAgentsTitle")}
                </h2>
                <p className="mt-2 text-[13px] text-muted">{t("homeAgentsSubtitle")}</p>
              </div>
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
                  <li className="rounded-[28px] ee-panel p-5 text-center ee-lift" key={agent.id}>
                    <div className="relative mx-auto w-fit">
                      <Avatar alt={agent.name} className="mx-auto ring-4 ring-brandsoft" size={68} src={agent.avatar} ring={false} />
                      <span className="absolute -bottom-1 -right-1 grid h-6 w-6 place-items-center rounded-full bg-card shadow-soft">
                        <BadgeCheck className="h-[18px] w-[18px] text-primary" aria-hidden="true" />
                      </span>
                    </div>
                    <p className="mt-3.5 font-display text-[14.5px] font-bold text-foreground">{agent.name}</p>
                    <p className="mt-0.5 text-[11.5px] text-muted">{agent.agency}</p>
                    <p className="mt-2 text-[12px] font-semibold text-muted">
                      {agent.listingCount === 1
                        ? t("agentsActiveListingOne")
                        : t("agentsActiveListingsOther", { count: agent.listingCount })}
                    </p>
                    <Link className="ee-btn ee-btn-ghost mt-4 h-9 w-full text-[12.5px]" href={`/agents/${agent.id}`}>
                      {t("agentsViewProfile")}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-[24px] border border-dashed border-line bg-card p-8 text-center text-[13px] text-muted">
                {t("agentsEmptyTitle")}
              </p>
            )}

            <div className="relative mt-6 overflow-hidden rounded-[30px] ee-bg-brand p-7 text-cream shadow-lift">
              <span aria-hidden="true" className="ee-hairline absolute inset-x-8 top-0 opacity-70" />
              <div className="relative flex flex-wrap items-center gap-5">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-cream/15 bg-cream/10">
                  <Building2 className="h-5 w-5 text-gold-bright" aria-hidden="true" />
                </span>
                <div className="min-w-[180px] flex-1">
                  <p className="font-display text-[20px] leading-tight">{t("homeOwnerTitle")}</p>
                  <p className="mt-1.5 text-[12.5px] leading-5 text-cream/70">{t("homeOwnerBody")}</p>
                </div>
                <Link className="ee-btn ee-btn-gold ee-sheen h-11 px-5 text-[12.5px]" href="/owner/add-property">
                  {t("homeListProperty")}
                </Link>
              </div>
            </div>
          </Reveal>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
