"use client"

import Link from "next/link"
import { Bath, BedDouble, Heart, MapPin, Ruler } from "lucide-react"
import { useMarketplace } from "@/context/marketplace-context"
import { useTranslation } from "@/i18n-context"
import { useCurrency } from "@/components/ee/currency-preference"
import { formatUsd } from "@/lib/currency"
import { etb, type Listing } from "@/lib/ee-data"
import { cn } from "@/lib/utils"

export function FavoriteButton({ slug, className }: { slug: string; className?: string }) {
  const { isFavorite, toggleFavorite } = useMarketplace()
  const { t } = useTranslation()
  const active = isFavorite(slug)
  return (
    <button
      aria-label={active ? t("removeFromFavorites") : t("saveToFavorites")}
      aria-pressed={active}
      className={cn(
        "grid h-8 w-8 place-items-center rounded-full bg-white/95 text-muted shadow-sm transition hover:scale-105 hover:text-danger",
        active && "text-danger",
        className
      )}
      onClick={(event) => {
        event.preventDefault()
        event.stopPropagation()
        toggleFavorite(slug)
      }}
      type="button"
    >
      <Heart className={cn("h-4 w-4", active && "fill-danger")} />
    </button>
  )
}

export function ListingCard({ listing, className }: { listing: Listing; className?: string }) {
  const { t } = useTranslation()
  const { currency } = useCurrency()
  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift",
        className
      )}
    >
      <Link className="relative block" href={`/properties/${listing.slug}`} tabIndex={-1}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          alt={listing.title}
          className="h-44 w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          src={listing.image}
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {listing.verified && (
            <span className="inline-flex items-center gap-1 rounded-md bg-deep/90 px-2 py-0.5 text-[10.5px] font-bold text-cream backdrop-blur">
              ✓ {t("verified")}
            </span>
          )}
          {listing.tag && (
            <span className="inline-flex items-center rounded-md bg-gold px-2 py-0.5 text-[10.5px] font-bold text-deep">
              {listing.tag}
            </span>
          )}
        </div>
      </Link>
      <FavoriteButton className="absolute right-3 top-3" slug={listing.slug} />

      <div className="flex flex-1 flex-col p-4">
        <Link className="font-display text-[15px] font-bold leading-snug text-foreground hover:text-primary" href={`/properties/${listing.slug}`}>
          {listing.title}
        </Link>
        <p className="mt-1.5 flex items-center gap-1 text-[12px] text-muted">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          {listing.location}
        </p>
        <p className="mt-3 font-display text-[19px] font-extrabold text-primary">
          {currency === "USD"
            ? `${formatUsd(listing.priceUsd)}${listing.purpose === "rent" ? ` ${t("perMonthShort")}` : ""}`
            : listing.purpose === "rent"
              ? `${etb(listing.price)} ${t("perMonthShort")}`
              : etb(listing.price)}
        </p>
        <p className="text-[11px] text-muted">
          {currency === "USD"
            ? `≈ ETB ${listing.price.toLocaleString("en-US")}`
            : t("usdApprox", { amount: listing.priceUsd.toLocaleString("en-US") })}
        </p>

        <div className="mt-3 flex items-center gap-4 border-t border-line/80 pt-3 text-[12px] font-medium text-foreground/80">
          {listing.beds > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <BedDouble className="h-4 w-4 text-muted" /> {listing.beds}
            </span>
          )}
          {listing.baths > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <Bath className="h-4 w-4 text-muted" /> {listing.baths}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <Ruler className="h-4 w-4 text-muted" /> {listing.area} m²
          </span>
        </div>
      </div>
    </article>
  )
}
