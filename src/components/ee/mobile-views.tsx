"use client"

import Link from "next/link"
import { ArrowRight, Building2, FileText, Search, TrendingUp, Wallet } from "lucide-react"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { ListingCard } from "@/components/ee/listing-card"
import { useTranslation } from "@/i18n-context"
import { etb, type Listing } from "@/lib/ee-data"

export function MobileCustomerView({ listings }: { listings: Listing[] }) {
  const { t } = useTranslation()
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8">
        <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-golddeep">{t("mobileAppEyebrow")}</p>
        <h1 className="mt-2 font-display text-[28px] font-extrabold leading-tight sm:text-[34px]">{t("mobileAppTitle")}</h1>
        <p className="mt-2 max-w-2xl text-[13.5px] leading-6 text-muted">{t("mobileAppLead")}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream" href="/customer">
            {t("mobileOpenCustomer")} <ArrowRight className="h-4 w-4" />
          </Link>
          <Link className="inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-card px-4 text-[12.5px] font-semibold" href="/mobile/tenant">
            {t("mobileOpenTenant")} <ArrowRight className="h-4 w-4" />
          </Link>
          <Link className="inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-card px-4 text-[12.5px] font-semibold" href="/search">
            <Search className="h-4 w-4" /> {t("mobileSearchProperties")}
          </Link>
        </div>

        <h2 className="mt-8 font-display text-[20px] font-extrabold">{t("mobilePublishedTitle")}</h2>
        {listings.length === 0 ? (
          <p className="mt-3 rounded-2xl border border-dashed border-line bg-card p-8 text-center text-[13px] text-muted">
            {t("mobilePublishedEmpty")}
          </p>
        ) : (
          <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {listings.map((listing) => (
              <li key={listing.slug}>
                <ListingCard listing={listing} />
              </li>
            ))}
          </ul>
        )}
      </main>
      <SiteFooter />
    </>
  )
}

export function MobileTenantView({ withAreaCount, avgPerSqm }: { withAreaCount: number; avgPerSqm: number }) {
  const { t } = useTranslation()
  const cards = [
    { href: "/tenant/lease", icon: FileText, titleKey: "mobileLease", bodyKey: "mobileLeaseBody" },
    { href: "/tenant/payments", icon: Wallet, titleKey: "mobileRentPayments", bodyKey: "mobileRentPaymentsBody" },
    { href: "/messages", icon: ArrowRight, titleKey: "mobileMessages", bodyKey: "mobileMessagesBody" },
    { href: "/tenant/market-intelligence", icon: TrendingUp, titleKey: "mobileMarketTitle", bodyKey: "mobileMarketBody" },
  ]
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8">
        <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-golddeep">{t("mobileTenantEyebrow")}</p>
        <h1 className="mt-2 font-display text-[28px] font-extrabold leading-tight sm:text-[34px]">{t("mobileTenantTitle")}</h1>
        <p className="mt-2 max-w-2xl text-[13.5px] leading-6 text-muted">{t("mobileTenantLead")}</p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map(({ href, icon: Icon, titleKey, bodyKey }) => (
            <Link
              className="rounded-2xl border border-line bg-card p-4 shadow-card transition hover:border-primary/40"
              href={href}
              key={href}
            >
              <Icon className="h-5 w-5 text-primary" />
              <p className="mt-2 text-[13.5px] font-bold">{t(titleKey)}</p>
              <p className="text-[12px] text-muted">{t(bodyKey)}</p>
            </Link>
          ))}
        </div>

        <div className="mt-6 rounded-2xl border border-line bg-card p-5 shadow-card">
          <p className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.14em] text-muted">
            <Building2 className="h-4 w-4" /> {t("mobileSnapshot")}
          </p>
          <p className="mt-2 text-[13px] text-muted">{t("mobileSnapshotBody", { count: withAreaCount })}</p>
          <p className="mt-1 font-display text-[24px] font-extrabold text-primary">
            {avgPerSqm > 0 ? `${etb(avgPerSqm)} / m²` : t("mobileNoData")}
          </p>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
