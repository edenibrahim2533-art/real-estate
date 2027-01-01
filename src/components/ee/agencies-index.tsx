"use client"

import Link from "next/link"
import { Building2, BadgeCheck } from "lucide-react"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { Metric, Pill } from "@/components/ee/ui"
import { useTranslation } from "@/i18n-context"

interface AgencyRow {
  slug: string
  name: string
  agents: number
  verified: number
  listings: number
}

export function AgenciesIndex({ agencies }: { agencies: AgencyRow[] }) {
  const { t } = useTranslation()
  const agentsTotal = agencies.reduce((sum, agency) => sum + agency.agents, 0)
  const listingsTotal = agencies.reduce((sum, agency) => sum + agency.listings, 0)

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
          <h1 className="mt-2 font-display text-[30px] font-extrabold leading-tight sm:text-[36px]">
            {t("agenciesTitle")}
          </h1>
          <p className="mt-3 text-[14px] leading-7 text-muted">{t("agenciesSubtitle")}</p>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Metric icon={<Building2 className="h-5 w-5" />} label={t("agenciesEyebrow")} value={agencies.length} />
          <Metric icon={<BadgeCheck className="h-5 w-5" />} label={t("agenciesMetricVerified")} tone="green" value={agencies.filter((a) => a.verified > 0).length} />
          <Metric label={t("agenciesAgentCount")} tone="gold" value={agentsTotal} />
          <Metric label={t("agentsMetricListings")} value={listingsTotal} />
        </div>

        {agencies.length === 0 ? (
          <p className="mt-8 rounded-2xl border border-dashed border-line bg-card p-10 text-center text-[13px] text-muted">
            {t("agentsEmptyTitle")}
          </p>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {agencies.map((agency) => (
              <article className="flex flex-col rounded-2xl border border-line bg-card p-5 shadow-card" key={agency.name}>
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-display text-[18px] font-extrabold text-foreground">{agency.name === "Independent agents" ? t("independentAgents") : agency.name}</h2>
                  <Pill tone={agency.verified > 0 ? "green" : "gold"}>
                    {agency.verified > 0 ? t("agenciesVerified") : t("agenciesPending")}
                  </Pill>
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-2 text-center">
                  <div className="rounded-xl bg-surface/70 px-2 py-2">
                    <dt className="text-[10px] text-muted">{t("agenciesAgentCount")}</dt>
                    <dd className="font-display text-[15px] font-extrabold">{agency.agents}</dd>
                  </div>
                  <div className="rounded-xl bg-surface/70 px-2 py-2">
                    <dt className="text-[10px] text-muted">{t("agenciesListingCount")}</dt>
                    <dd className="font-display text-[15px] font-extrabold">{agency.listings}</dd>
                  </div>
                </dl>
                <Link
                  className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-line px-4 text-[12.5px] font-bold text-foreground transition hover:border-primary/40 hover:text-primary"
                  href={`/agencies/${agency.slug}`}
                >
                  {t("agenciesViewProfile")}
                </Link>
              </article>
            ))}
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  )
}
