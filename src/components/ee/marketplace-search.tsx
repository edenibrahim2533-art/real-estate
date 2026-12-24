"use client"

import { useState } from "react"
import Link from "next/link"
import { Box, Building2, CalendarDays, House, LandPlot, MapPin, Search, Store, TreePine } from "lucide-react"
import { cn } from "@/lib/utils"

const tabs = [
  { key: "buy", label: "Buy", icon: House, purpose: "sale", type: "" },
  { key: "rent", label: "Rent", icon: CalendarDays, purpose: "rent", type: "" },
  { key: "projects", label: "Projects", icon: Building2, purpose: "sale", type: "apartment" },
  { key: "land", label: "Land", icon: TreePine, purpose: "sale", type: "land" },
  { key: "commercial", label: "Commercial", icon: Store, purpose: "sale", type: "commercial" },
]

export function MarketplaceSearch() {
  const [tab, setTab] = useState("buy")
  const active = tabs.find((item) => item.key === tab) ?? tabs[0]

  return (
    <div className="rounded-3xl border border-line/80 bg-white/95 p-4 shadow-[0_30px_60px_-35px_rgba(10,47,35,0.55)] backdrop-blur sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Property purpose" className="flex flex-wrap gap-1.5">
          {tabs.map(({ key, label, icon: Icon }) => (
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
              {label}
            </button>
          ))}
        </div>
        <div className="hidden items-center gap-2 lg:flex">
          <Link
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-line px-3.5 text-[12.5px] font-semibold text-foreground hover:border-primary/40"
            href="/properties/3-bedroom-apartment-bole#tour"
          >
            <Box className="h-4 w-4 text-primary" /> Explore in 3D
          </Link>
          <Link
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-line px-3.5 text-[12.5px] font-semibold text-foreground hover:border-primary/40"
            href="/properties/3-bedroom-apartment-bole#tour"
          >
            <span className="grid h-5 w-5 place-items-center rounded-full border border-primary text-[9px] font-bold text-primary">
              360
            </span>
            Virtual Tour
          </Link>
        </div>
      </div>

      <form action="/search" className="mt-4 grid gap-2.5 lg:grid-cols-[1.2fr_1fr_0.9fr_1fr_auto]">
        <input name="purpose" type="hidden" value={active.purpose} />
        <input name="propertyType" type="hidden" value={active.type} />
        <label className="flex h-[52px] items-center gap-3 rounded-xl border border-line bg-surface/60 px-3.5">
          <MapPin className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span className="min-w-0 flex-1">
            <span className="block text-[10.5px] font-semibold uppercase tracking-wide text-muted">Location</span>
            <select aria-label="Location" className="w-full bg-transparent text-[13.5px] font-semibold text-foreground outline-none" name="location" defaultValue="Addis Ababa">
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
            <span className="block text-[10.5px] font-semibold uppercase tracking-wide text-muted">Property Type</span>
            <span className="block text-[13.5px] font-semibold text-foreground">
              {active.type ? active.type.charAt(0).toUpperCase() + active.type.slice(1) : "Any type"}
            </span>
          </span>
        </label>

        <label className="flex h-[52px] items-center gap-3 rounded-xl border border-line bg-surface/60 px-3.5">
          <LandPlot className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span className="min-w-0 flex-1">
            <span className="block text-[10.5px] font-semibold uppercase tracking-wide text-muted">Bedrooms</span>
            <select aria-label="Bedrooms" className="w-full bg-transparent text-[13.5px] font-semibold text-foreground outline-none" name="minBedrooms" defaultValue="">
              <option value="">Any</option>
              <option value="1">1+</option>
              <option value="2">2+</option>
              <option value="3">3+</option>
              <option value="4">4+</option>
            </select>
          </span>
        </label>

        <label className="flex h-[52px] items-center gap-3 rounded-xl border border-line bg-surface/60 px-3.5">
          <span className="min-w-0 flex-1">
            <span className="block text-[10.5px] font-semibold uppercase tracking-wide text-muted">Price Range</span>
            <span className="block text-[13.5px] font-semibold text-foreground">ETB 0 – Any</span>
          </span>
        </label>

        <button
          className="inline-flex h-[52px] items-center justify-center gap-2 rounded-xl bg-primary px-6 text-[14px] font-bold text-cream shadow-pill transition hover:bg-deep"
          type="submit"
        >
          <Search className="h-4 w-4" />
          Search Properties
        </button>
      </form>
    </div>
  )
}
