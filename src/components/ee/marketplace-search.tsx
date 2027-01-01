"use client"

import { useState } from "react"
import Link from "next/link"
import {
  Box,
  Building2,
  CalendarDays,
  ChevronDown,
  Coins,
  House,
  LandPlot,
  Map as MapIcon,
  MapPin,
  Search,
  Store,
  TreePine,
} from "lucide-react"
import { useTranslation } from "@/i18n-context"
import { cn } from "@/lib/utils"

const tabs = [
  { key: "buy", labelKey: "navBuy", icon: House, purpose: "sale" },
  { key: "rent", labelKey: "navRent", icon: CalendarDays, purpose: "rent" },
  { key: "offplan", labelKey: "navOffPlan", icon: Building2, purpose: "sale" },
  { key: "land", labelKey: "typeLand", icon: TreePine, purpose: "sale" },
  { key: "commercial", labelKey: "typeCommercial", icon: Store, purpose: "sale" },
]

const segmentClass = "flex h-[54px] items-center gap-2.5 rounded-xl px-3 transition-colors hover:bg-surface/70"
const selectClass = "w-full appearance-none bg-transparent pr-5 text-[13.5px] font-semibold text-foreground outline-none"

export function MarketplaceSearch({ publicMode = false }: { publicMode?: boolean } = {}) {
  const { t } = useTranslation()
  const [tab, setTab] = useState("buy")
  const active = tabs.find((item) => item.key === tab) ?? tabs[0]

  return (
    <div className="rounded-2xl border border-line bg-card p-3 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5">
        <div
          aria-label={t("searchAriaPurpose")}
          className="inline-flex flex-wrap gap-1 rounded-full bg-surface p-1"
          role="tablist"
        >
          {tabs.map(({ key, labelKey, icon: Icon }) => (
            <button
              aria-selected={tab === key}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[12.5px] font-semibold transition-colors",
                tab === key ? "bg-primary text-cream" : "text-foreground/70 hover:bg-card hover:text-foreground"
              )}
              key={key}
              onClick={() => setTab(key)}
              role="tab"
              type="button"
            >
              <Icon className="h-4 w-4" />
              {t(labelKey)}
            </button>
          ))}
        </div>
        <div className={cn("hidden items-center gap-2 lg:flex", publicMode && "lg:hidden")}>
          <Link
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-card px-3.5 text-[12px] font-semibold text-foreground transition hover:border-primary/40 hover:text-primary"
            href="/map"
          >
            <MapIcon className="h-4 w-4 text-primary" /> {t("homeMapSearch")}
          </Link>
          <Link
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-card px-3.5 text-[12px] font-semibold text-foreground transition hover:border-primary/40 hover:text-primary"
            href="/properties/3-bedroom-apartment-bole#tour"
          >
            <Box className="h-4 w-4 text-primary" /> {t("searchExplore3d")}
          </Link>
        </div>
      </div>

      <form
        action="/search"
        className="grid gap-2 rounded-xl border border-line bg-surface/50 p-2 lg:grid-cols-[1.1fr_1fr_0.9fr_auto] lg:items-center lg:gap-0"
      >
        <input name="purpose" type="hidden" value={active.purpose} />

        <label className={cn(segmentClass, "rounded-xl bg-card lg:rounded-r-none lg:border-r lg:border-line")}>
          <MapPin className="h-[18px] w-[18px] shrink-0 text-gold" aria-hidden="true" />
          <span className="min-w-0 flex-1">
            <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">{t("location")}</span>
            <span className="relative block">
              <select aria-label={t("location")} className={selectClass} name="location" defaultValue="Addis Ababa">
                <option>Addis Ababa</option>
                <option>Bole</option>
                <option>Kazanchis</option>
                <option>CMC</option>
                <option>Ayat</option>
                <option>Gerji</option>
                <option>Yeka</option>
                <option>Bahir Dar</option>
                <option>Hawassa</option>
              </select>
              <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-0 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            </span>
          </span>
        </label>

        <label className={cn(segmentClass, "rounded-xl bg-card lg:rounded-none lg:border-r lg:border-line")}>
          <Building2 className="h-[18px] w-[18px] shrink-0 text-gold" aria-hidden="true" />
          <span className="min-w-0 flex-1">
            <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">{t("propertyType")}</span>
            <span className="relative block">
              <select aria-label={t("propertyType")} className={selectClass} name="propertyType" defaultValue="">
                <option value="">{t("searchAllTypes")}</option>
                <option value="apartment">{t("typeApartment")}</option>
                <option value="house">{t("typeHouse")}</option>
                <option value="villa">{t("typeVilla")}</option>
                <option value="commercial">{t("typeCommercial")}</option>
                <option value="land">{t("typeLand")}</option>
              </select>
              <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-0 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            </span>
          </span>
        </label>

        <label className={cn(segmentClass, "rounded-xl bg-card lg:rounded-l-none")}>
          <Coins className="h-[18px] w-[18px] shrink-0 text-gold" aria-hidden="true" />
          <span className="min-w-0 flex-1">
            <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">{t("searchPriceRange")}</span>
            <span className="block truncate text-[13.5px] font-semibold text-foreground">{t("searchPriceRangeValue")}</span>
          </span>
        </label>

        <button className="ee-btn ee-btn-primary h-12 w-full px-6 text-[14px] lg:w-auto" type="submit">
          <Search className="h-4 w-4" />
          {t("searchButton")}
        </button>
      </form>
    </div>
  )
}
