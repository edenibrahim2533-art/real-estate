"use client"

import Link from "next/link"
import { ArrowRight, BadgeCheck, Building2, CreditCard, Play, ShieldCheck, Users } from "lucide-react"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { MarketplaceSearch } from "@/components/ee/marketplace-search"
import { IMG } from "@/lib/ee-data"
import { useTranslation } from "@/i18n-context"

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

const benefits = [
  { titleKey: "trustVerifiedTitle", bodyKey: "publicBenefitVerifiedBody", icon: ShieldCheck },
  { titleKey: "trustAgentsTitle", bodyKey: "publicBenefitAgentsBody", icon: BadgeCheck },
  { titleKey: "trustPaymentsTitle", bodyKey: "publicBenefitPaymentsBody", icon: CreditCard },
  { titleKey: "publicBenefitToursTitle", bodyKey: "publicBenefitToursBody", icon: Play },
]

/** Promotional landing page for visitors who are not signed in. Contains no property records. */
export function PublicLanding() {
  const { t } = useTranslation()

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
              <p className="mt-4 max-w-xl text-[14px] leading-6 text-cream/85 sm:text-[15px]">{t("publicIntro")}</p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link className="ee-btn ee-btn-gold h-11 px-6 text-[14px]" href="/login">
                  {t("signIn")} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  className="inline-flex h-11 items-center rounded-xl border border-white/35 bg-white/10 px-6 text-[14px] font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
                  href="/register"
                >
                  {t("register")}
                </Link>
              </div>

              <ul className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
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

        <section aria-label={t("homeMapSearch")} className="relative z-10 mx-auto -mt-14 max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <MarketplaceSearch publicMode />
        </section>

        <section aria-label={t("homeCategoriesTitle")} className="mx-auto max-w-[1400px] px-4 pt-10 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-[20px] leading-tight text-foreground sm:text-[24px]">{t("homeCategoriesTitle")}</h2>
            <Link className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-primary hover:text-deep" href="/login?next=%2Fsearch">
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

        <section aria-label={t("publicBenefitsTitle")} className="mx-auto max-w-[1400px] px-4 pt-10 sm:px-6 lg:px-8">
          <h2 className="font-display text-[20px] leading-tight text-foreground sm:text-[24px]">{t("publicBenefitsTitle")}</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((item) => {
              const Icon = item.icon
              return (
                <li className="rounded-xl border border-line bg-card p-4" key={item.titleKey}>
                  <span className="grid h-10 w-10 place-items-center rounded-lg bg-brandsoft text-primary">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-3 font-display text-[15px] text-foreground">{t(item.titleKey)}</h3>
                  <p className="mt-1 text-[12.5px] leading-5 text-muted">{t(item.bodyKey)}</p>
                </li>
              )
            })}
          </ul>
        </section>

        <section className="mx-auto max-w-[1400px] px-4 pt-10 sm:px-6 lg:px-8">
          <div className="relative isolate overflow-hidden rounded-2xl bg-deep px-5 py-5 text-cream sm:px-8 sm:py-6">
            <div className="flex flex-wrap items-center gap-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/10 text-gold-bright">
                <Building2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-[200px] flex-1">
                <p className="font-display text-[18px] leading-tight sm:text-[20px]">{t("homeOwnerTitle")}</p>
                <p className="mt-1 text-[12.5px] text-cream/75">{t("homeOwnerBody")}</p>
              </div>
              <Link className="ee-btn ee-btn-gold h-10 px-5 text-[13px]" href="/login?next=%2Fowner%2Fadd-property">
                {t("homeListProperty")}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

      </main>
      <SiteFooter minimal />
    </>
  )
}
