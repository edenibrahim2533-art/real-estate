"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowRight, LayoutGrid, List } from "lucide-react"
import { ListingCard } from "@/components/ee/listing-card"
import { useTranslation } from "@/i18n-context"
import type { Listing, ListingType } from "@/lib/ee-data"
import { cn } from "@/lib/utils"

const filters: Array<{ labelKey: string; value: ListingType | "all" }> = [
  { labelKey: "filterAll", value: "all" },
  { labelKey: "typeApartment", value: "Apartment" },
  { labelKey: "typeHouse", value: "House" },
  { labelKey: "typeVilla", value: "Villa" },
  { labelKey: "typeCommercial", value: "Commercial" },
  { labelKey: "typeLand", value: "Land" },
]

export function FeaturedListings({ listings }: { listings: Listing[] }) {
  const { t } = useTranslation()
  const [filter, setFilter] = useState<ListingType | "all">("all")
  const [view, setView] = useState<"grid" | "list">("grid")
  const visible = listings
    .filter((listing) => !listing.offPlan)
    .filter((listing) => filter === "all" || listing.type === filter)
    .slice(0, view === "grid" ? 8 : 4)

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-[20px] leading-tight text-foreground sm:text-[24px]">{t("featuredTitle")}</h2>
        <div className="flex items-center gap-2">
          <div className="no-scrollbar flex max-w-full gap-1 overflow-x-auto rounded-full bg-surface p-1">
            {filters.map((item) => (
              <button
                aria-pressed={filter === item.value}
                className={cn(
                  "h-8 shrink-0 rounded-full px-3 text-[12px] font-semibold transition-colors",
                  filter === item.value ? "bg-primary text-cream" : "text-foreground/70 hover:bg-card hover:text-foreground"
                )}
                key={item.value}
                onClick={() => setFilter(item.value)}
                type="button"
              >
                {t(item.labelKey)}
              </button>
            ))}
          </div>
          <div className="hidden items-center gap-1 rounded-full bg-surface p-1 sm:flex">
            <button
              aria-label={t("viewGrid")}
              aria-pressed={view === "grid"}
              className={cn(
                "grid h-8 w-8 place-items-center rounded-full transition-colors",
                view === "grid" ? "bg-primary text-cream" : "text-foreground/60 hover:text-foreground"
              )}
              onClick={() => setView("grid")}
              type="button"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              aria-label={t("viewList")}
              aria-pressed={view === "list"}
              className={cn(
                "grid h-8 w-8 place-items-center rounded-full transition-colors",
                view === "list" ? "bg-primary text-cream" : "text-foreground/60 hover:text-foreground"
              )}
              onClick={() => setView("list")}
              type="button"
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className={cn("grid gap-4", view === "grid" ? "sm:grid-cols-2 xl:grid-cols-4" : "grid-cols-1")}>
        {visible.map((listing) => (
          <ListingCard key={listing.slug} listing={listing} />
        ))}
        {visible.length === 0 && (
          <p className="col-span-full rounded-2xl border border-dashed border-line bg-card p-8 text-center text-sm text-muted">
            {t("featuredEmpty")}
          </p>
        )}
      </div>

      <div className="mt-6 flex justify-center">
        <Link className="ee-btn ee-btn-ghost h-10 rounded-full px-5 text-[12.5px]" href="/search">
          {t("viewAllProperties")} <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  )
}
