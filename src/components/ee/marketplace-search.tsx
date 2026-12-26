"use client"

import { useState } from "react"
import Link from "next/link"
import {
  Box,
  Building2,
  CalendarDays,
  ChevronDown,
  House,
  LandPlot,
  MapPin,
  Search,
  Store,
  TreePine,
} from "lucide-react"
import { useTranslation } from "@/i18n-context"
import { cn } from "@/lib/utils"

const tabs = [
  { key: "buy", labelKey: "navBuy", icon: House, purpose: "sale", type: "" },
  { key: "rent", labelKey: "navRent", icon: CalendarDays, purpose: "rent", type: "" },
  { key: "projects", labelKey: "navProjects", icon: Building2, purpose: "sale", type: "apartment" },
  { key: "land", labelKey: "typeLand", icon: TreePine, purpose: "sale", type: "land" },
  { key: "commercial", labelKey: "typeCommercial", icon: Store, purpose: "sale", type: "commercial" },
]

const typeKeys: Record<string, string> = {
  house: "typeHouse",
  apartment: "typeApartment",
  condo: "typeApartment",
  villa: "typeVilla",
  land: "typeLand",
  commercial: "typeCommercial",
}

const segmentClass =
  "flex h-[58px] items-center gap-3 rounded-2xl px-4 transition-colors hover:bg-surface/60 lg:rounded-full lg:border-r lg:border-line/60 lg:last-of-type:border-r-0"

const selectClass =
  "w-full appearance-none bg-transparent pr-5 text-[14px] font-semibold text-foreground outline-none"

export function MarketplaceSearch() {
  const { t } = useTranslation()
  const [tab, setTab] = useState("buy")
  const active = tabs.find((item) => item.key === tab) ?? tabs[0]

  return (
    <div className="ee-glass rounded-[34px] p-2.5 sm:p-3">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1.5 pb-2.5 pt-1">
        <div
          aria-label={t("searchAriaPurpose")}
          className="inline-flex flex-wrap gap-1 rounded-full border border-line/60 bg-surface/60 p-1"
          role="tablist"
        >
          {tabs.map(({ key, labelKey, icon: Icon }) => (
            <button
              aria-selected={tab === key}
              className={cn(
                "inline-flex h-9 items-center gap-2 rounded-full px-3.5 text-[12.5px] font-semibold transition-all duration-300",
                tab === key
                  ? "bg-deep text-cream shadow-pill"
                  : "text-foreground/70 hover:bg-card hover:text-foreground"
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
        <div className="hidden items-center gap-1.5 pr-1 lg:flex">
          <Link
            className="inline-flex h-9 items-center gap-2 rounded-full border border-line/80 bg-card/70 px-3.5 text-[12px] font-semibold text-foreground transition hover:border-primary/40 hover:text-primary"
            href="/properties/3-bedroom-apartment-bole#tour"
          >
            <Box className="h-4 w-4 text-primary" /> {t("searchExplore3d")}
          </Link>
          <Link
            className="inline-flex h-9 items-center gap-2 rounded-full border border-line/80 bg-card/70 px-3.5 text-[12px] font-semibold text-foreground transition hover:border-primary/40 hover:text-primary"
            href="/properties/3-bedroom-apartment-bole#tour"
          >
            <span className="grid h-5 w-5 place-items-center rounded-full bg-brandsoft text-[9px] font-bold text-primary">
              360
            </span>
            {t("searchVirtualTour")}
          </Link>
        </div>
      </div>

      <form
        action="/search"
        className="grid gap-1.5 rounded-[26px] border border-line/70 bg-card p-2 shadow-soft lg:grid-cols-[1.15fr_1fr_0.8fr_0.95fr_auto] lg:items-center lg:rounded-full lg:gap-0"
      >
        <input name="purpose" type="hidden" value={active.purpose} />
        <input name="propertyType" type="hidden" value={active.type} />

        <label className={segmentClass}>
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-gold/25 bg-goldsoft text-goldink">
            <MapPin className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[9.5px] font-semibold uppercase tracking-[0.2em] text-muted">{t("location")}</span>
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

        <div className={segmentClass}>
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-gold/25 bg-goldsoft text-goldink">
            <Building2 className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[9.5px] font-semibold uppercase tracking-[0.2em] text-muted">{t("propertyType")}</span>
            <span className="block truncate text-[13.5px] font-semibold text-foreground">
              {active.type ? t(typeKeys[active.type] ?? active.type) : t("searchAnyType")}
            </span>
          </span>
        </div>

        <label className={segmentClass}>
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-gold/25 bg-goldsoft text-goldink">
            <LandPlot className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[9.5px] font-semibold uppercase tracking-[0.2em] text-muted">{t("bedrooms")}</span>
            <span className="relative block">
              <select aria-label={t("bedrooms")} className={selectClass} name="minBedrooms" defaultValue="">
                <option value="">{t("any")}</option>
                <option value="1">1+</option>
                <option value="2">2+</option>
                <option value="3">3+</option>
                <option value="4">4+</option>
              </select>
              <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-0 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            </span>
          </span>
        </label>

        <div className={segmentClass}>
          <span className="min-w-0 flex-1">
            <span className="block text-[9.5px] font-semibold uppercase tracking-[0.2em] text-muted">{t("searchPriceRange")}</span>
            <span className="block truncate text-[13.5px] font-semibold text-foreground">{t("searchPriceRangeValue")}</span>
          </span>
        </div>

        <button className="ee-btn ee-btn-primary ee-sheen h-[56px] w-full px-7 text-[14px] lg:w-auto" type="submit">
          <Search className="h-4 w-4" />
          {t("searchButton")}
        </button>
      </form>
    </div>
  )
}
