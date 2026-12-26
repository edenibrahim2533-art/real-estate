"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { ArrowRight, BedDouble, MapPin, Ruler } from "lucide-react"
import { MarketplaceMap } from "@/components/ee/marketplace-map"
import { useTranslation } from "@/i18n-context"
import { etb, listings as staticListings, type Listing, type ListingType } from "@/lib/ee-data"
import { cn } from "@/lib/utils"

const typeOptions: Array<{ labelKey: string; value: "all" | ListingType }> = [
  { labelKey: "mapAllTypes", value: "all" },
  { labelKey: "typeApartment", value: "Apartment" },
  { labelKey: "typeVilla", value: "Villa" },
  { labelKey: "typeHouse", value: "House" },
  { labelKey: "typeCommercial", value: "Commercial" },
  { labelKey: "typeLand", value: "Land" },
]

export function MapSearch({ initialPurpose, listings = staticListings }: { initialPurpose: "sale" | "rent"; listings?: Listing[] }) {
  const { t } = useTranslation()
  const [purpose, setPurpose] = useState<"sale" | "rent">(initialPurpose)
  const [type, setType] = useState<"all" | ListingType>("all")
  const [selected, setSelected] = useState<string | null>(null)

  const results = useMemo(
    () => listings.filter((listing) => listing.purpose === purpose && (type === "all" || listing.type === type)),
    [listings, purpose, type]
  )

  const pins = useMemo(
    () =>
      results.map((listing) => ({
        slug: listing.slug,
        label: listing.purpose === "rent" ? `${Math.round(listing.price / 1000)}K` : `${(listing.price / 1_000_000).toFixed(1)}M`,
        lat: listing.lat,
        lng: listing.lng,
      })),
    [results]
  )

  const active = results.find((listing) => listing.slug === selected) ?? null

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-card p-2 shadow-card">
        <div className="flex rounded-xl bg-surface p-1">
          {(["sale", "rent"] as const).map((option) => (
            <button
              aria-pressed={purpose === option}
              className={cn(
                "inline-flex h-9 items-center rounded-lg px-4 text-[12.5px] font-bold transition",
                purpose === option ? "bg-primary text-cream shadow-pill" : "text-foreground/70 hover:text-foreground"
              )}
              key={option}
              onClick={() => {
                setPurpose(option)
                setSelected(null)
              }}
              type="button"
            >
              {option === "sale" ? t("navBuy") : t("navRent")}
            </button>
          ))}
        </div>
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
          {typeOptions.map((option) => (
            <button
              aria-pressed={type === option.value}
              className={cn(
                "inline-flex h-9 shrink-0 items-center rounded-xl px-3 text-[12px] font-semibold transition",
                type === option.value ? "bg-brandsoft text-primary ring-1 ring-primary/30" : "border border-line text-foreground/75 hover:bg-surface"
              )}
              key={option.value}
              onClick={() => {
                setType(option.value)
                setSelected(null)
              }}
              type="button"
            >
              {t(option.labelKey)}
            </button>
          ))}
        </div>
        <span className="ml-auto pr-2 text-[12px] font-semibold text-muted">
          {results.length === 1
            ? t("mapHomesOnMapOne")
            : t("mapHomesOnMapOther", { count: results.length })}
        </span>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        <div>
          <ul className="ee-scroll max-h-[640px] space-y-3 overflow-y-auto pr-1">
            {results.map((listing) => {
              const isActive = listing.slug === selected
              return (
                <li key={listing.slug}>
                  <button
                    aria-pressed={isActive}
                    className={cn(
                      "flex w-full gap-3 rounded-2xl border bg-card p-3 text-left shadow-card transition hover:border-primary/40",
                      isActive ? "border-primary ring-2 ring-primary/20" : "border-line"
                    )}
                    onClick={() => setSelected(listing.slug)}
                    type="button"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img alt={listing.title} className="h-20 w-24 shrink-0 rounded-xl object-cover" src={listing.image} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-bold text-foreground">{listing.title}</span>
                      <span className="mt-0.5 flex items-center gap-1 truncate text-[11.5px] text-muted">
                        <MapPin className="h-3 w-3 shrink-0" /> {listing.location}
                      </span>
                      <span className="mt-1 block font-display text-[15px] font-extrabold text-primary">
                        {etb(listing.price)}
                        {listing.purpose === "rent" && <span className="text-[10.5px] font-medium text-muted"> {t("perMonthShort")}</span>}
                      </span>
                      <span className="mt-1 flex flex-wrap items-center gap-x-3 text-[11px] text-muted">
                        <span className="inline-flex items-center gap-1"><BedDouble className="h-3 w-3" /> {listing.beds} {t("bedsShort")}</span>
                        <span className="inline-flex items-center gap-1"><Ruler className="h-3 w-3" /> {listing.area} m²</span>
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
            {results.length === 0 && (
              <li className="rounded-2xl border border-dashed border-line bg-card p-6 text-center text-[12.5px] text-muted">
                {t("mapNoHomes")}
              </li>
            )}
          </ul>
        </div>

        <div className="relative min-h-[420px] overflow-hidden rounded-2xl border border-line bg-surface shadow-card xl:min-h-[640px]">
          <MarketplaceMap
            className="absolute inset-0"
            onSelect={(slug) => setSelected(slug)}
            pins={pins}
            selected={selected}
            zoom={11.6}
          />

          {active && (
            <div className="absolute left-3 right-3 top-3 z-10 flex flex-wrap items-center gap-3 rounded-2xl bg-card/95 p-3 shadow-lift backdrop-blur sm:right-auto sm:max-w-[420px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt={active.title} className="h-16 w-20 rounded-xl object-cover" src={active.image} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-bold">{active.title}</p>
                <p className="truncate text-[11.5px] text-muted">{active.location}</p>
                <p className="text-[12.5px] font-bold text-primary">
                  {etb(active.price)}
                  {active.purpose === "rent" && <span className="text-[10.5px] font-medium text-muted"> {t("perMonthShort")}</span>}
                </p>
              </div>
              <Link
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-[12px] font-bold text-cream"
                href={`/properties/${active.slug}`}
              >
                {t("open")} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
