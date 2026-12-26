"use client"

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
import { Reveal } from "@/components/ee/reveal"
import { Avatar, IconBox } from "@/components/ee/ui"
import { IMG, etb, featuredAgents, projects, type Listing } from "@/lib/ee-data"
import { useTranslation } from "@/i18n-context"

const stats = [
  { value: "12,842", labelKey: "homeStatProperties" },
  { value: "1,286", labelKey: "homeStatAgents" },
  { value: "147", labelKey: "homeStatProjects" },
  { value: "Addis Ababa", labelKey: "homeStatLocation", valueKey: "homeStatLocationValue" },
]

const trustKeys = [
  { titleKey: "trustVerifiedTitle", bodyKey: "trustVerifiedBody" },
  { titleKey: "trustAgentsTitle", bodyKey: "trustAgentsBody" },
  { titleKey: "trustKycTitle", bodyKey: "trustKycBody" },
  { titleKey: "trustPaymentsTitle", bodyKey: "trustPaymentsBody" },
  { titleKey: "trustContractsTitle", bodyKey: "trustContractsBody" },
  { titleKey: "trustCommissionTitle", bodyKey: "trustCommissionBody" },
]

const trustIcons = [ShieldCheck, Users, BadgeCheck, CreditCard, FileText, Coins]
const projectPointKeys = ["homeProjectPoint1", "homeProjectPoint2", "homeProjectPoint3", "homeProjectPoint4"]
const featuredProject = projects[0]

export function HomeLanding({ listings }: { listings: Listing[] }) {
  const { t } = useTranslation()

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
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(98deg,rgba(5,35,26,0.96)_0%,rgba(5,35,26,0.88)_32%,rgba(5,35,26,0.48)_62%,rgba(5,35,26,0.12)_100%)]" />
          <div className="absolute inset-x-0 bottom-0 -z-10 h-44 bg-gradient-to-t from-background via-background/50 to-transparent" />

          <div className="mx-auto max-w-[1400px] px-4 pb-44 pt-14 sm:px-6 lg:px-8 lg:pb-52 lg:pt-20">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2.5 rounded-full border border-cream/15 bg-cream/[0.07] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-gold-bright backdrop-blur-md">
                <span aria-hidden="true" className="ee-live-dot h-1.5 w-1.5 rounded-full bg-gold" />
                {t("homeEyebrow")}
              </span>

              <h1 className="mt-6 font-display text-[42px] font-extrabold leading-[0.98] tracking-[-0.04em] sm:text-[60px] lg:text-[76px]">
                {t("homeTitleLine1")}
                <br />
                <span className="ee-text-gradient">{t("homeTitleLine2")}</span>
              </h1>

              <p className="mt-6 max-w-xl text-[15.5px] leading-8 text-cream/75 sm:text-[16.5px]">
                {t("homeSubtitle")}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link className="ee-btn ee-btn-gold ee-sheen h-12 px-6 text-[14px]" href="/search">
                  {t("homeHeroCta")}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  className="ee-btn h-12 border border-cream/20 bg-cream/[0.06] px-6 text-[14px] text-cream backdrop-blur-md hover:bg-cream/[0.12]"
                  href="/owner/add-property"
                >
                  {t("homeListProperty")}
                </Link>
              </div>

              <dl className="mt-12 grid w-full max-w-2xl grid-cols-2 gap-px overflow-hidden rounded-3xl border border-cream/10 bg-cream/10 backdrop-blur-md sm:grid-cols-4">
                {stats.map((stat) => (
                  <div className="bg-forest/50 px-4 py-4 sm:px-5" key={stat.labelKey}>
                    <dd
                      className={
                        stat.valueKey
                          ? "tnum whitespace-nowrap font-display text-[17px] font-extrabold leading-tight text-cream sm:text-[19px]"
                          : "tnum whitespace-nowrap font-display text-[22px] font-extrabold leading-tight text-cream sm:text-[24px]"
                      }
                    >
                      {stat.valueKey ? t(stat.valueKey) : stat.value}
                    </dd>
                    <dt className="mt-1 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-cream/55">
                      {t(stat.labelKey)}
                    </dt>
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

        <section aria-label="Why EthioEstate" className="mx-auto max-w-[1400px] px-4 pt-14 sm:px-6 lg:px-8">
          <Reveal>
            <div className="mb-6 flex items-center gap-4">
              <p className="shrink-0 text-[11px] font-bold uppercase tracking-[0.2em] text-goldink">
                {t("homeTrustEyebrow")}
              </p>
              <span aria-hidden="true" className="h-px flex-1 bg-line" />
            </div>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              {trustKeys.map((item, index) => {
                const Icon = trustIcons[index] ?? ShieldCheck
                return (
                  <li
                    className="group rounded-3xl border border-line/70 bg-card/70 p-4 backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:border-primary/20 hover:bg-card hover:shadow-card"
                    key={item.titleKey}
                  >
                    <IconBox className="h-10 w-10 rounded-xl" tone="gold">
                      <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                    </IconBox>
                    <p className="mt-3.5 text-[13px] font-bold text-foreground">{t(item.titleKey)}</p>
                    <p className="mt-1 text-[11.5px] leading-5 text-muted">{t(item.bodyKey)}</p>
                  </li>
                )
              })}
            </ul>
          </Reveal>
        </section>

        <section className="mx-auto max-w-[1400px] px-4 pt-16 sm:px-6 lg:px-8" id="featured">
          <FeaturedListings listings={listings} />
        </section>

        <section className="mx-auto grid max-w-[1400px] gap-10 px-4 pt-16 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-12 lg:px-8">
          <Reveal>
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <p className="inline-flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.2em] text-goldink">
                  <span aria-hidden="true" className="h-px w-7 bg-gradient-to-r from-transparent to-gold" />
                  {t("homeProjectsEyebrow")}
                </p>
                <h2 className="mt-2 font-display text-[24px] font-extrabold leading-[1.1] text-foreground sm:text-[28px]">
                  {t("homeProjectsTitle")}
                </h2>
                <p className="mt-1.5 text-[13px] text-muted">{t("homeProjectsSubtitle")}</p>
              </div>
              <Link
                className="inline-flex shrink-0 items-center gap-1 text-[12.5px] font-semibold text-primary transition hover:gap-2 hover:text-deep"
                href="/projects"
              >
                {t("homeViewAll")} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <article className="group overflow-hidden rounded-3xl border border-line/80 bg-card shadow-card ee-lift">
              <div className="grid sm:grid-cols-[minmax(0,250px)_1fr]">
                <div className="relative min-h-[230px] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    alt={featuredProject.name}
                    className="absolute inset-0 h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
                    src={featuredProject.image}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-forest/75 via-transparent to-transparent" />
                  <span className="absolute left-4 top-4 inline-flex items-center rounded-full ee-bg-gold px-3 py-1 text-[10.5px] font-bold text-[#2a1c05] shadow-gold">
                    {featuredProject.status}
                  </span>
                  <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 text-[11.5px] font-medium text-cream">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> {featuredProject.location}
                  </span>
                </div>
                <div className="flex flex-col p-6">
                  <h3 className="font-display text-[21px] font-extrabold leading-tight text-foreground">
                    {featuredProject.name}
                  </h3>
                  <p className="tnum mt-2 font-display text-[22px] font-extrabold text-primary">
                    {t("homeFromPrice", { price: etb(featuredProject.priceFrom) })}
                  </p>
                  <ul className="mt-4 grid gap-2 text-[12.5px] text-foreground/80 sm:grid-cols-2">
                    {projectPointKeys.map((pointKey) => (
                      <li className="flex items-center gap-2" key={pointKey}>
                        <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-oksoft text-ok">
                          <Check className="h-2.5 w-2.5" aria-hidden="true" />
                        </span>
                        {t(pointKey)}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-surface/80 px-3 py-1.5 text-[12px] font-semibold text-foreground/80">
                      <BedDouble className="h-4 w-4 text-muted" aria-hidden="true" /> {featuredProject.beds}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-surface/80 px-3 py-1.5 text-[12px] font-semibold text-foreground/80">
                      <Ruler className="h-4 w-4 text-muted" aria-hidden="true" /> {featuredProject.area}
                    </span>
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

            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {projects.slice(1).map((project) => (
                <li key={project.slug}>
                  <Link
                    className="group flex items-center gap-3.5 rounded-3xl border border-line/80 bg-card p-3 shadow-soft transition duration-300 hover:-translate-y-0.5 hover:shadow-card"
                    href={`/projects/${project.slug}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img alt="" className="h-16 w-[72px] rounded-2xl object-cover" src={project.image} />
                    <span className="min-w-0">
                      <span className="block truncate text-[13px] font-bold text-foreground group-hover:text-primary">
                        {project.name}
                      </span>
                      <span className="block truncate text-[11.5px] text-muted">{project.location}</span>
                      <span className="tnum block text-[12px] font-bold text-primary">
                        {t("homeFromPrice", { price: etb(project.priceFrom) })}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={120}>
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <p className="inline-flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.2em] text-goldink">
                  <span aria-hidden="true" className="h-px w-7 bg-gradient-to-r from-transparent to-gold" />
                  {t("homeAgentsEyebrow")}
                </p>
                <h2 className="mt-2 font-display text-[24px] font-extrabold leading-[1.1] text-foreground sm:text-[28px]">
                  {t("homeAgentsTitle")}
                </h2>
                <p className="mt-1.5 text-[13px] text-muted">{t("homeAgentsSubtitle")}</p>
              </div>
              <Link
                className="inline-flex shrink-0 items-center gap-1 text-[12.5px] font-semibold text-primary transition hover:gap-2 hover:text-deep"
                href="/agents"
              >
                {t("homeViewAll")} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <ul className="grid gap-3 sm:grid-cols-3">
              {featuredAgents.map((agent) => (
                <li
                  className="rounded-3xl border border-line/80 bg-card p-5 text-center shadow-card ee-lift"
                  key={agent.name}
                >
                  <div className="relative mx-auto w-fit">
                    <Avatar alt={agent.name} className="mx-auto ring-4 ring-brandsoft" size={68} src={agent.avatar} ring={false} />
                    <span className="absolute -bottom-1 -right-1 grid h-6 w-6 place-items-center rounded-full bg-card shadow-soft">
                      <BadgeCheck className="h-[18px] w-[18px] text-primary" aria-hidden="true" />
                    </span>
                  </div>
                  <p className="mt-3.5 font-display text-[14.5px] font-bold text-foreground">{agent.name}</p>
                  <p className="mt-0.5 text-[11.5px] text-muted">{agent.title}</p>
                  <p className="mt-2 inline-flex items-center gap-1 text-[12px] font-semibold text-goldink">
                    <Star className="h-3.5 w-3.5 fill-gold text-gold" aria-hidden="true" /> {agent.rating}
                    <span className="font-normal text-muted">{t("homeReviewsCount", { count: agent.reviews })}</span>
                  </p>
                  <Link className="ee-btn ee-btn-ghost mt-4 h-9 w-full text-[12.5px]" href="/messages">
                    {t("contact")}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="relative mt-5 overflow-hidden rounded-3xl ee-bg-brand p-6 text-cream shadow-lift">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-70"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)",
                  backgroundSize: "42px 42px",
                }}
              />
              <div className="relative flex flex-wrap items-center gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-cream/15 bg-cream/10">
                  <Building2 className="h-5 w-5 text-gold-bright" aria-hidden="true" />
                </span>
                <div className="min-w-[180px] flex-1">
                  <p className="font-display text-[16px] font-bold">{t("homeOwnerTitle")}</p>
                  <p className="mt-0.5 text-[12.5px] leading-5 text-cream/70">{t("homeOwnerBody")}</p>
                </div>
                <Link className="ee-btn ee-btn-gold h-11 px-5 text-[12.5px]" href="/owner/add-property">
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
