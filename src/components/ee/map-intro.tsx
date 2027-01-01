"use client"

import Link from "next/link"
import { Map as MapIcon, SlidersHorizontal } from "lucide-react"
import { useTranslation } from "@/i18n-context"

export function MapIntro() {
  const { t } = useTranslation()
  const tips = [
    { title: t("mapTip1Title"), body: t("mapTip1Body") },
    { title: t("mapTip2Title"), body: t("mapTip2Body") },
    { title: t("mapTip3Title"), body: t("mapTip3Body") },
  ]
  return (
    <>
      <nav aria-label={t("portalBreadcrumb")} className="flex flex-wrap items-center gap-1.5 text-[12px] text-muted">
        <Link className="hover:text-primary" href="/">
          {t("breadcrumbHome")}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-foreground">{t("footerLinkMap")}</span>
      </nav>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.18em] text-golddeep">
            <MapIcon className="h-4 w-4" /> {t("mapExploreByLocation")}
          </p>
          <h1 className="mt-1.5 font-display text-[28px] font-extrabold leading-tight sm:text-[34px]">{t("mapPageTitle")}</h1>
          <p className="mt-2 text-[13.5px] leading-6 text-muted">{t("mapPageBody")}</p>
        </div>
        <Link
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-card px-4 text-[13px] font-semibold transition hover:border-primary/40"
          href="/search"
        >
          <SlidersHorizontal className="h-4 w-4" /> {t("mapAdvancedFilters")}
        </Link>
      </div>

      <section className="mt-8 grid gap-4 rounded-2xl border border-line bg-card p-5 shadow-card sm:grid-cols-3">
        {tips.map((item) => (
          <div key={item.title}>
            <p className="font-display text-[14px] font-bold">{item.title}</p>
            <p className="mt-1 text-[12.5px] leading-5 text-muted">{item.body}</p>
          </div>
        ))}
      </section>
    </>
  )
}
