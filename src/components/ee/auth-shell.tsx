"use client"

import type { ReactNode } from "react"
import { BadgeCheck } from "lucide-react"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { useTranslation } from "@/i18n-context"

export function AuthShell({ children }: { children: ReactNode }) {
  const { t } = useTranslation()
  const badges = [t("trustVerifiedTitle"), t("trustAgentsTitle"), t("trustPaymentsTitle"), t("trustContractsTitle")]

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <div className="grid overflow-hidden rounded-[36px] border border-line/70 bg-card/60 shadow-lift backdrop-blur-xl lg:grid-cols-[1.05fr_1fr]">
          <aside className="relative hidden overflow-hidden bg-forest p-10 text-cream lg:flex lg:flex-col lg:justify-between">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt="" className="absolute inset-0 h-full w-full object-cover" src="/images/hero-skyline.png" />
            <div className="absolute inset-0 bg-[linear-gradient(160deg,rgba(5,35,26,0.96)_0%,rgba(5,35,26,0.72)_55%,rgba(5,35,26,0.35)_100%)]" />

            <div className="relative">
              <p className="inline-flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.2em] text-gold-bright">
                <span aria-hidden="true" className="h-px w-7 bg-gradient-to-r from-transparent to-gold" />
                {t("homeEyebrow")}
              </p>
              <h2 className="mt-5 font-display text-[44px] font-extrabold leading-[1.02] tracking-[-0.04em]">
                {t("homeTitleLine1")}
                <br />
                <span className="ee-text-gradient">{t("homeTitleLine2")}</span>
              </h2>
              <p className="mt-5 max-w-sm text-[14px] leading-7 text-cream/70">{t("homeSubtitle")}</p>
            </div>

            <ul className="relative mt-10 flex flex-wrap gap-2">
              {badges.map((label) => (
                <li
                  className="inline-flex items-center gap-1.5 rounded-full border border-cream/15 bg-cream/10 px-3 py-1.5 text-[11.5px] font-semibold backdrop-blur-md"
                  key={label}
                >
                  <BadgeCheck className="h-3.5 w-3.5 text-gold-bright" aria-hidden="true" />
                  {label}
                </li>
              ))}
            </ul>
          </aside>

          <div className="flex items-center justify-center px-4 py-8 sm:px-10 sm:py-12">
            <div className="w-full max-w-md">{children}</div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
