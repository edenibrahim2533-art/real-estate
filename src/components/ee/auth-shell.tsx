"use client"

import type { ReactNode } from "react"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { useTranslation } from "@/i18n-context"

export function AuthShell({ children }: { children: ReactNode }) {
  const { t } = useTranslation()

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl border border-line bg-card shadow-card lg:grid lg:grid-cols-[1fr_1.05fr]">
          <aside className="relative hidden min-h-[580px] overflow-hidden bg-deep lg:block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt={t("homeHeroImageAlt")} className="absolute inset-0 h-full w-full object-cover" src="/images/hero-skyline.png" />
            <div className="absolute inset-0 bg-[linear-gradient(175deg,rgba(6,78,59,0.35)_0%,rgba(4,45,34,0.82)_62%,rgba(4,45,34,0.96)_100%)]" />
            <div className="relative flex h-full flex-col justify-end p-9 text-cream">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-gold-bright">{t("homeHeroEyebrow")}</p>
              <h2 className="mt-2 font-display text-[30px] leading-[1.1] text-white">
                {t("homeTitleLine1")}
                <br />
                {t("homeTitleLine2Prefix")} <span className="text-gold-bright">{t("homeTitleLine2")}</span>
              </h2>
              <p className="mt-3 max-w-sm text-[13px] leading-6 text-cream/80">{t("publicIntro")}</p>
            </div>
          </aside>

          <div className="flex items-center justify-center px-4 py-7 sm:px-10 sm:py-10">
            <div className="w-full max-w-md">{children}</div>
          </div>
        </div>
      </main>
      <SiteFooter minimal />
    </>
  )
}
