"use client"

import Link from "next/link"
import { ArrowRight, BadgeCheck, Building2, MapPin, Star } from "lucide-react"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { Metric, Pill } from "@/components/ee/ui"
import { useTranslation } from "@/i18n-context"
import { directoryAgencies } from "@/lib/directory-data"

export function AgenciesIndex() {
  const { t } = useTranslation()
  const agentsTotal = directoryAgencies.reduce((sum, agency) => sum + agency.agents, 0)
  const listingsTotal = directoryAgencies.reduce((sum, agency) => sum + agency.listings, 0)

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[12px] text-muted">
          <Link className="hover:text-primary" href="/">{t("breadcrumbHome")}</Link>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-foreground">{t("breadcrumbAgencies")}</span>
        </nav>
        <div className="mt-3 max-w-2xl">
          <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-golddeep">{t("agenciesEyebrow")}</p>
          <h1 className="mt-2 font-display text-[36px] font-extrabold leading-tight sm:text-[42px]">
            {t("agenciesTitle")}
          </h1>
          <p className="mt-3 text-[14px] leading-7 text-muted">{t("agenciesSubtitle")}</p>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Metric icon={<Building2 className="h-5 w-5" />} label={t("agenciesEyebrow")} value={directoryAgencies.length} />
          <Metric icon={<BadgeCheck className="h-5 w-5" />} label={t("agenciesMetricVerified")} tone="green" value={directoryAgencies.filter((a) => a.verified).length} />
          <Metric label={t("agenciesAgentCount")} tone="gold" value={agentsTotal} />
          <Metric label={t("agentsMetricListings")} value={listingsTotal} />
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {directoryAgencies.map((agency) => (
            <article className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-card" key={agency.slug}>
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img alt={agency.name} className="h-40 w-full object-cover" src={agency.cover} />
                <span className="absolute left-3 top-3">
                  <Pill tone={agency.verified ? "green" : "gold"}>
                    {agency.verified ? t("agenciesVerified") : t("agenciesPending")}
                  </Pill>
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-display text-[18px] font-extrabold text-foreground">{agency.name}</h2>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[12.5px] font-bold text-golddeep">
                    <Star className="h-3.5 w-3.5 fill-gold text-gold" /> {agency.rating}
                  </span>
                </div>
                <p className="mt-1 text-[12.5px] text-muted">{agency.tagline}</p>
                <p className="mt-3 flex items-start gap-1.5 text-[12px] text-foreground/80">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted" /> {agency.areas.join(" · ")}
                </p>
                <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-surface/70 px-2 py-2">
                    <dt className="text-[10px] text-muted">{t("agenciesAgentCount")}</dt>
                    <dd className="font-display text-[15px] font-extrabold">{agency.agents}</dd>
                  </div>
                  <div className="rounded-xl bg-surface/70 px-2 py-2">
                    <dt className="text-[10px] text-muted">{t("agenciesListingCount")}</dt>
                    <dd className="font-display text-[15px] font-extrabold">{agency.listings}</dd>
                  </div>
                  <div className="rounded-xl bg-surface/70 px-2 py-2">
                    <dt className="text-[10px] text-muted">{t("agenciesReviewCount")}</dt>
                    <dd className="font-display text-[15px] font-extrabold">{agency.reviews}</dd>
                  </div>
                </dl>
                <Link
                  className="mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream transition hover:bg-deep"
                  href={`/agencies/${agency.slug}`}
                >
                  {t("agenciesViewProfile")} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
