"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowRight, Box, Play } from "lucide-react"
import { ListingCard } from "@/components/ee/listing-card"
import { Reveal } from "@/components/ee/reveal"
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
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.2em] text-goldink">
            <span aria-hidden="true" className="h-px w-7 bg-gradient-to-r from-transparent to-gold" />
            {t("homeFeaturedEyebrow")}
          </p>
          <h2 className="mt-2 font-display text-[26px] font-extrabold leading-[1.1] text-foreground sm:text-[32px]">
            {t("featuredTitle")}
          </h2>
        </div>
        <div className="no-scrollbar flex max-w-full gap-1 overflow-x-auto rounded-full border border-line/80 bg-card/80 p-1 shadow-soft backdrop-blur">
          {filters.map((item) => (
            <button
              aria-pressed={filter === item.value}
              className={cn(
                "h-9 shrink-0 rounded-full px-3.5 text-[12.5px] font-semibold transition-all duration-300",
                filter === item.value
                  ? "bg-deep text-cream shadow-pill"
                  : "text-foreground/70 hover:bg-surface hover:text-foreground"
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

      <Reveal>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-[repeat(4,minmax(0,1fr))_minmax(0,1.35fr)]">
          {visible.map((listing) => (
            <ListingCard key={listing.slug} listing={listing} />
          ))}
          {visible.length === 0 && (
            <p className="col-span-full rounded-3xl border border-dashed border-line bg-card p-10 text-center text-sm text-muted">
              {t("featuredEmpty")}
            </p>
          )}

          <article className="group relative hidden min-h-[380px] overflow-hidden rounded-3xl xl:block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt="360 degree virtual tours"
              className="absolute inset-0 h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
              src="/images/interior.png"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-forest via-forest/70 to-forest/10" />
            <div className="relative flex h-full flex-col justify-end p-6 text-cream">
              <span className="mb-3 inline-flex w-fit items-center gap-1.5 rounded-full border border-cream/20 bg-cream/10 px-3 py-1 text-[11px] font-semibold backdrop-blur-md">
                <Box className="h-3.5 w-3.5 text-gold-bright" aria-hidden="true" />
                360°
              </span>
              <h3 className="font-display text-[26px] font-extrabold leading-[1.05]">
                {t("tourTitleLine1")}
                <br />
                {t("tourTitleLine2")}
              </h3>
              <p className="mt-2.5 max-w-[250px] text-[12.5px] leading-5 text-cream/75">{t("tourBody")}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Link className="ee-btn ee-btn-gold h-10 px-4 text-[12.5px]" href="/properties/3-bedroom-apartment-bole#tour">
                  <Play className="h-3.5 w-3.5" /> {t("take360Tour")}
                </Link>
                <Link
                  className="ee-btn h-10 border border-cream/25 bg-cream/[0.08] px-4 text-[12.5px] text-cream backdrop-blur-md hover:bg-cream/15"
                  href="/properties/3-bedroom-apartment-bole#tour"
                >
                  <Box className="h-3.5 w-3.5" /> {t("searchExplore3d")}
                </Link>
              </div>
            </div>
          </article>
        </div>
      </Reveal>

      <div className="mt-7 flex justify-end">
        <Link className="ee-btn ee-btn-ghost h-11 px-5" href="/search">
          {t("viewAllProperties")} <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  )
}
