"use client"

import { useState } from "react"
import Link from "next/link"
import { Box, Building2, CalendarDays, House, LandPlot, MapPin, Search, Store, TreePine } from "lucide-react"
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

export function MarketplaceSearch() {
  const { t } = useTranslation()
  const [tab, setTab] = useState("buy")
  const active = tabs.find((item) => item.key === tab) ?? tabs[0]

  return (
    <div className="rounded-3xl border border-line/80 bg-white/95 p-4 shadow-[0_30px_60px_-35px_rgba(10,47,35,0.55)] backdrop-blur sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label={t("searchAriaPurpose")} className="flex flex-wrap gap-1.5">
          {tabs.map(({ key, labelKey, icon: Icon }) => (
            <button
              aria-selected={tab === key}
              className={cn(
                "inline-flex h-10 items-center gap-2 rounded-xl px-4 text-[13px] font-semibold transition",
                tab === key
                  ? "bg-primary text-cream shadow-pill"
                  : "text-foreground/75 hover:bg-surface"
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
        <div className="hidden items-center gap-2 lg:flex">
          <Link
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-line px-3.5 text-[12.5px] font-semibold text-foreground hover:border-primary/40"
            href="/properties/3-bedroom-apartment-bole#tour"
          >
            <Box className="h-4 w-4 text-primary" /> {t("searchExplore3d")}
          </Link>
          <Link
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-line px-3.5 text-[12.5px] font-semibold text-foreground hover:border-primary/40"
            href="/properties/3-bedroom-apartment-bole#tour"
          >
            <span className="grid h-5 w-5 place-items-center rounded-full border border-primary text-[9px] font-bold text-primary">
              360
            </span>
            {t("searchVirtualTour")}
          </Link>
        </div>
      </div>

      <form action="/search" className="mt-4 grid gap-2.5 lg:grid-cols-[1.2fr_1fr_0.9fr_1fr_auto]">
        <input name="purpose" type="hidden" value={active.purpose} />
        <input name="propertyType" type="hidden" value={active.type} />
        <label className="flex h-[52px] items-center gap-3 rounded-xl border border-line bg-surface/60 px-3.5">
          <MapPin className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span className="min-w-0 flex-1">
            <span className="block text-[10.5px] font-semibold uppercase tracking-wide text-muted">{t("location")}</span>
            <select aria-label={t("location")} className="w-full bg-transparent text-[13.5px] font-semibold text-foreground outline-none" name="location" defaultValue="Addis Ababa">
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
          </span>
        </label>

        <label className="flex h-[52px] items-center gap-3 rounded-xl border border-line bg-surface/60 px-3.5">
          <Building2 className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span className="min-w-0 flex-1">
            <span className="block text-[10.5px] font-semibold uppercase tracking-wide text-muted">{t("propertyType")}</span>
            <span className="block text-[13.5px] font-semibold text-foreground">
              {active.type ? t(typeKeys[active.type] ?? active.type) : t("searchAnyType")}
            </span>
          </span>
        </label>

        <label className="flex h-[52px] items-center gap-3 rounded-xl border border-line bg-surface/60 px-3.5">
          <LandPlot className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span className="min-w-0 flex-1">
            <span className="block text-[10.5px] font-semibold uppercase tracking-wide text-muted">{t("bedrooms")}</span>
            <select aria-label={t("bedrooms")} className="w-full bg-transparent text-[13.5px] font-semibold text-foreground outline-none" name="minBedrooms" defaultValue="">
              <option value="">{t("any")}</option>
              <option value="1">1+</option>
              <option value="2">2+</option>
              <option value="3">3+</option>
              <option value="4">4+</option>
            </select>
          </span>
        </label>

        <label className="flex h-[52px] items-center gap-3 rounded-xl border border-line bg-surface/60 px-3.5">
          <span className="min-w-0 flex-1">
            <span className="block text-[10.5px] font-semibold uppercase tracking-wide text-muted">{t("searchPriceRange")}</span>
            <span className="block text-[13.5px] font-semibold text-foreground">{t("searchPriceRangeValue")}</span>
          </span>
        </label>

        <button
          className="inline-flex h-[52px] items-center justify-center gap-2 rounded-xl bg-primary px-6 text-[14px] font-bold text-cream shadow-pill transition hover:bg-deep"
          type="submit"
        >
          <Search className="h-4 w-4" />
          {t("searchButton")}
        </button>
      </form>
    </div>
  )
}
