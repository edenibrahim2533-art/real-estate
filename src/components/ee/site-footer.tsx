"use client"

import Link from "next/link"
import { ArrowUpRight, MapPin } from "lucide-react"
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
    <footer className="relative isolate mt-24 overflow-hidden bg-forest text-cream">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 ee-bg-brand" />
      <span aria-hidden="true" className="ee-hairline absolute inset-x-0 top-0 opacity-60" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-60"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          maskImage: "radial-gradient(ellipse 80% 70% at 70% 0%, #000 10%, transparent 75%)",
          WebkitMaskImage: "radial-gradient(ellipse 80% 70% at 70% 0%, #000 10%, transparent 75%)",
        }}
      />

      <div className="mx-auto grid max-w-[1400px] gap-12 px-4 pb-4 pt-16 sm:px-6 lg:grid-cols-[1.15fr_2.4fr] lg:gap-16 lg:px-8 lg:pt-20">
        <div>
          <Logo tone="light" />
          <p className="mt-5 max-w-sm text-[15px] leading-7 text-cream/70">{t("footerTagline")}</p>
          <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-cream/15 bg-cream/[0.06] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-bright">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            {t("footerLocation")}
          </p>
          <Link className="ee-btn ee-btn-gold mt-7 h-12 px-5" href="/owner/add-property">
            {t("homeListProperty")}
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {columns.map((column) => (
            <div key={column.titleKey}>
              <h3 className="ee-kicker ee-kicker--light">{t(column.titleKey)}</h3>
              <ul className="mt-5 grid gap-3">
                {column.links.map((link) => (
                  <li key={link.labelKey}>
                    <Link
                      className="ee-link text-[13.5px] text-cream/65 transition-colors hover:text-cream"
                      href={link.href}
                    >
                      {t(link.labelKey)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <p
        aria-hidden="true"
        className="pointer-events-none select-none whitespace-nowrap px-2 text-center font-display text-[12vw] font-extrabold leading-[0.8] tracking-[-0.055em] text-cream/[0.06]"
      >
        EthioEstate
      </p>

      <div className="relative border-t border-cream/10">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-2 px-4 py-5 text-[11.5px] text-cream/50 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>{t("footerRights", { year: new Date().getFullYear() })}</p>
          <p>{t("footerPromise")}</p>
        </div>
      </div>
    </footer>
  )
}
