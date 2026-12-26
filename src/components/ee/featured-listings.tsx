"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowRight, Box, Play } from "lucide-react"
import { ListingCard } from "@/components/ee/listing-card"
import { useTranslation } from "@/i18n-context"
import { listings as staticListings, type Listing, type ListingType } from "@/lib/ee-data"
import { cn } from "@/lib/utils"

const filters: Array<{ labelKey: string; value: ListingType | "all" }> = [
  { labelKey: "filterAll", value: "all" },
  { labelKey: "typeApartment", value: "Apartment" },
  { labelKey: "typeHouse", value: "House" },
  { labelKey: "typeVilla", value: "Villa" },
  { labelKey: "typeCommercial", value: "Commercial" },
  { labelKey: "typeLand", value: "Land" },
]

export function FeaturedListings({ listings = staticListings }: { listings?: Listing[] }) {
  const { t } = useTranslation()
  const [filter, setFilter] = useState<ListingType | "all">("all")
  const visible = listings
    .filter((listing) => !listing.offPlan)
    .filter((listing) => filter === "all" || listing.type === filter)
    .slice(0, 4)

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-[26px] font-extrabold text-foreground">{t("featuredTitle")}</h2>
        <div className="flex flex-wrap gap-1.5 rounded-xl border border-line bg-white p-1.5">
          {filters.map((item) => (
            <button
              aria-pressed={filter === item.value}
              className={cn(
                "h-8 rounded-lg px-3 text-[12.5px] font-semibold transition",
                filter === item.value ? "bg-primary text-cream" : "text-foreground/70 hover:bg-surface"
              )}
              key={item.value}
              onClick={() => setFilter(item.value)}
              type="button"
            >
              {t(item.labelKey)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[repeat(4,minmax(0,1fr))_minmax(0,1.35fr)]">
        {visible.map((listing) => (
          <ListingCard key={listing.slug} listing={listing} />
        ))}
        {visible.length === 0 && (
          <p className="col-span-4 rounded-2xl border border-dashed border-line bg-white p-8 text-center text-sm text-muted">
            {t("featuredEmpty")}
          </p>
        )}

        <article className="relative hidden min-h-[360px] overflow-hidden rounded-2xl xl:block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt="360 degree virtual tours" className="absolute inset-0 h-full w-full object-cover" src="/images/interior.png" />
          <div className="absolute inset-0 bg-gradient-to-t from-forest via-forest/70 to-forest/10" />
          <div className="relative flex h-full flex-col justify-end p-6 text-cream">
            <span className="mb-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-cream/15 px-3 py-1 text-[11px] font-semibold">
              360°
            </span>
            <h3 className="font-display text-[22px] font-extrabold leading-tight">
              {t("tourTitleLine1")}
              <br />
              {t("tourTitleLine2")}
            </h3>
            <p className="mt-2 max-w-[240px] text-[12.5px] leading-5 text-cream/75">{t("tourBody")}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-gold px-4 text-[12.5px] font-bold text-deep transition hover:bg-[#e2b053]"
                href="/properties/3-bedroom-apartment-bole#tour"
              >
                <Play className="h-3.5 w-3.5" /> {t("take360Tour")}
              </Link>
              <Link
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-cream/40 px-4 text-[12.5px] font-bold text-cream transition hover:bg-cream/10"
                href="/properties/3-bedroom-apartment-bole#tour"
              >
                <Box className="h-3.5 w-3.5" /> {t("searchExplore3d")}
              </Link>
            </div>
          </div>
        </article>
      </div>

      <div className="mt-6 flex justify-end">
        <Link className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-primary hover:text-deep" href="/search">
          {t("viewAllProperties")} <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  )
}
