"use client"

import Link from "next/link"
import { Logo } from "@/components/ee/logo"
import { useTranslation } from "@/i18n-context"

const columns = [
  {
    titleKey: "footerColBuyRent",
    links: [
      { labelKey: "footerLinkAptBole", href: "/search?propertyType=apartment" },
      { labelKey: "footerLinkVillasAyat", href: "/search?propertyType=villa" },
      { labelKey: "footerLinkHousesRent", href: "/search?purpose=rent&propertyType=house" },
      { labelKey: "footerLinkCommercial", href: "/search?propertyType=commercial" },
      { labelKey: "footerLinkLand", href: "/search?propertyType=land" },
    ],
  },
  {
    titleKey: "footerColExplore",
    links: [
      { labelKey: "footerLinkMap", href: "/map" },
      { labelKey: "footerLinkProjects", href: "/projects" },
      { labelKey: "footerLinkDevelopers", href: "/developers" },
      { labelKey: "footerLinkAgencies", href: "/agencies" },
      { labelKey: "footerLinkOwners", href: "/owners" },
    ],
  },
  {
    titleKey: "footerColPros",
    links: [
      { labelKey: "footerLinkOwnerPortal", href: "/owner" },
      { labelKey: "footerLinkAddProperty", href: "/owner/add-property" },
      { labelKey: "footerLinkAgentWorkspace", href: "/agent" },
      { labelKey: "footerLinkAgencyMonetization", href: "/agency" },
      { labelKey: "footerLinkAdmin", href: "/admin" },
    ],
  },
  {
    titleKey: "footerColCompany",
    links: [
      { labelKey: "footerLinkCreateAccount", href: "/register" },
      { labelKey: "footerLinkSignIn", href: "/login" },
      { labelKey: "footerLinkSaved", href: "/saved" },
      { labelKey: "footerLinkMessages", href: "/messages" },
    ],
  },
]

export function SiteFooter({ minimal = false }: { minimal?: boolean } = {}) {
  const { t } = useTranslation()
  if (minimal) {
    return (
      <footer className="mt-12 bg-deep text-cream">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8">
          <Logo tone="light" />
          <nav aria-label={t("footerColCompany")} className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] text-cream/70">
            <Link className="transition-colors hover:text-cream" href="/search?purpose=sale">{t("navBuy")}</Link>
            <Link className="transition-colors hover:text-cream" href="/search?purpose=rent">{t("navRent")}</Link>
            <Link className="transition-colors hover:text-cream" href="/projects">{t("navProjects")}</Link>
            <Link className="transition-colors hover:text-cream" href="/login">{t("signIn")}</Link>
            <Link className="transition-colors hover:text-cream" href="/register">{t("register")}</Link>
          </nav>
          <p className="w-full text-[11.5px] text-cream/50 sm:w-auto">{t("footerRights", { year: new Date().getFullYear() })}</p>
        </div>
      </footer>
    )
  }
  return (
    <footer className="mt-16 bg-deep text-cream">
      <div className="mx-auto grid max-w-[1400px] gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[220px_1fr] lg:px-8">
        <div>
          <Logo tone="light" />
        </div>
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {columns.map((column) => (
            <div key={column.titleKey}>
              <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-cream/50">{t(column.titleKey)}</h3>
              <ul className="mt-3 grid gap-2">
                {column.links.map((link) => (
                  <li key={link.labelKey}>
                    <Link className="text-[13px] text-cream/70 transition-colors hover:text-cream" href={link.href}>
                      {t(link.labelKey)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-cream/10">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-1 px-4 py-4 text-[11.5px] text-cream/50 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>{t("footerRights", { year: new Date().getFullYear() })}</p>
        </div>
      </div>
    </footer>
  )
}
