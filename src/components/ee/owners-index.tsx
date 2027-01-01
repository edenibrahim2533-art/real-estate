"use client"

import Link from "next/link"
import { ArrowRight, BadgeCheck, MapPin } from "lucide-react"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { Avatar, Metric, Pill } from "@/components/ee/ui"
import { useTranslation } from "@/i18n-context"

export interface OwnerCard {
  id: string
  name: string
  kycStatus: string
  accountType: string
  companyName?: string | null
  role: string
  agency?: string | null
  listings: number
}

export function OwnersIndex({
  owners,
  verified,
  companies,
  listingsCount,
}: {
  owners: OwnerCard[]
  verified: number
  companies: number
  listingsCount: number
}) {
  const { t } = useTranslation()
  const kycTone = (status: string): "green" | "gold" | "grey" => {
    if (status === "verified") return "green"
    if (status === "pending") return "gold"
    return "grey"
  }
  const kycKey = (status: string) => {
    if (status === "verified") return "kycStatusVerified"
    if (status === "pending") return "kycStatusPending"
    if (status === "rejected") return "kycStatusRejected"
    return "kycStatusNone"
  }

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[12px] text-muted">
          <Link className="hover:text-primary" href="/">
            {t("breadcrumbHome")}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-foreground">{t("ownersTitle")}</span>
        </nav>
        <div className="mt-3 max-w-2xl">
          <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-golddeep">{t("ownersEyebrow")}</p>
          <h1 className="mt-2 font-display text-[32px] font-extrabold leading-tight sm:text-[38px]">{t("ownersTitle")}</h1>
          <p className="mt-3 text-[14px] leading-7 text-muted">{t("ownersSubtitle")}</p>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Metric label={t("ownersMetricAccounts")} value={owners.length} />
          <Metric icon={<BadgeCheck className="h-5 w-5" />} label={t("ownersMetricVerified")} tone="green" value={verified} />
          <Metric label={t("ownersMetricCompanies")} tone="gold" value={companies} />
          <Metric label={t("ownersMetricListings")} value={listingsCount} />
        </div>

        {owners.length === 0 ? (
          <p className="mt-8 rounded-2xl border border-dashed border-line bg-card p-10 text-center text-[13px] text-muted">
            {t("ownersEmpty")}
          </p>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {owners.map((owner) => (
              <article className="flex h-full flex-col rounded-2xl border border-line bg-card p-5 shadow-card" key={owner.id}>
                <div className="flex items-start gap-4">
                  <Avatar alt={owner.name} size={56} src="/images/avatar-agent.png" ring={false} />
                  <div className="min-w-0 flex-1">
                    <h2 className="font-display text-[17px] font-extrabold leading-tight">{owner.name}</h2>
                    <p className="text-[11.5px] text-muted">
                      {owner.accountType === "company" ? owner.companyName || t("ownersCompanyAccount") : t("ownersIndividualAccount")}
                      {owner.role === "developer" ? ` · ${t("ownersDeveloper")}` : ""}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <Pill tone={kycTone(owner.kycStatus)}>{t(kycKey(owner.kycStatus))}</Pill>
                      <Pill tone="grey">{t("ownersListingCount", { count: owner.listings })}</Pill>
                    </div>
                  </div>
                </div>
                {owner.agency && (
                  <p className="mt-4 flex items-start gap-1.5 text-[12px] text-foreground/80">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted" /> {owner.agency}
                  </p>
                )}
                <Link
                  className="mt-auto inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line px-4 pt-0 text-[12.5px] font-bold text-foreground transition hover:border-primary/40 hover:text-primary"
                  href="/search"
                >
                  {t("ownersBrowse")} <ArrowRight className="h-4 w-4" />
                </Link>
              </article>
            ))}
          </div>
        )}

        <section className="mt-8 flex flex-wrap items-center gap-4 rounded-2xl bg-gradient-to-r from-deep to-forest p-6 text-cream">
          <div className="min-w-0 flex-1">
            <p className="font-display text-[20px] font-extrabold">{t("ownersCtaTitle")}</p>
            <p className="mt-1 max-w-2xl text-[13px] leading-6 text-cream/75">{t("ownersCtaBody")}</p>
          </div>
          <Link className="inline-flex h-11 items-center gap-2 rounded-xl bg-gold px-5 text-[13px] font-bold text-deep transition hover:bg-[#e2b053]" href="/owner">
            {t("ownersCtaButton")} <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
