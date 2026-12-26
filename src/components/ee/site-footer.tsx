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

export function SiteFooter() {
  const { t } = useTranslation()
  return (
    <footer className="border-t border-line bg-deep text-cream">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.2fr_2.4fr] lg:px-8">
        <div>
          <Logo tone="light" />
          <p className="mt-5 max-w-xs text-sm leading-6 text-cream/65">{t("footerTagline")}</p>
          <p className="mt-5 text-[11px] uppercase tracking-[0.18em] text-gold">{t("footerLocation")}</p>
        </div>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {columns.map((column) => (
            <div key={column.titleKey}>
              <h3 className="font-display text-[13px] font-bold text-gold">{t(column.titleKey)}</h3>
              <ul className="mt-3 space-y-2">
                {column.links.map((link) => (
                  <li key={link.labelKey}>
                    <Link className="text-[13px] text-cream/70 transition hover:text-cream" href={link.href}>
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
        <div className="mx-auto flex max-w-[1400px] flex-col gap-2 px-4 py-5 text-[11.5px] text-cream/50 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>{t("footerRights", { year: new Date().getFullYear() })}</p>
          <p>{t("footerPromise")}</p>
        </div>
      </div>
    </footer>
  )
}
