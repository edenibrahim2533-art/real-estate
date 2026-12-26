"use client"

import Link from "next/link"
import { ArrowUpRight, Bath, BedDouble, Heart, MapPin, Ruler, ShieldCheck } from "lucide-react"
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
        "grid h-9 w-9 place-items-center rounded-full bg-card/90 text-muted shadow-soft backdrop-blur-md transition hover:scale-110 hover:text-danger",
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
      <Heart className={cn("h-[17px] w-[17px]", active && "fill-danger")} />
    </button>
  )
}

export function ListingCard({ listing, className }: { listing: Listing; className?: string }) {
  const { t } = useTranslation()
  const { currency } = useCurrency()

  const price =
    currency === "USD"
      ? `${formatUsd(listing.priceUsd)}${listing.purpose === "rent" ? ` ${t("perMonthShort")}` : ""}`
      : listing.purpose === "rent"
        ? `${etb(listing.price)} ${t("perMonthShort")}`
        : etb(listing.price)

  const approx =
    currency === "USD"
      ? `≈ ETB ${listing.price.toLocaleString("en-US")}`
      : t("usdApprox", { amount: listing.priceUsd.toLocaleString("en-US") })

  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-3xl border border-line/80 bg-card shadow-card ee-lift",
        className
      )}
    >
      <Link className="relative block" href={`/properties/${listing.slug}`} tabIndex={-1}>
        <div className="relative aspect-[4/3] overflow-hidden bg-surface">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt={listing.title}
            className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.06]"
            src={listing.image}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/5 to-transparent" />
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            {listing.verified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-card/90 px-2.5 py-1 text-[10.5px] font-bold text-deep shadow-soft backdrop-blur-md">
                <ShieldCheck className="h-3 w-3 text-primary" aria-hidden="true" />
                {t("verified")}
              </span>
            )}
            {listing.tag && (
              <span className="inline-flex items-center rounded-full ee-bg-gold px-2.5 py-1 text-[10.5px] font-bold text-[#2a1c05] shadow-gold">
                {listing.tag}
              </span>
            )}
          </div>
          <span className="absolute bottom-3 left-3 inline-flex max-w-[calc(100%-1.5rem)] items-center gap-1.5 rounded-full bg-black/35 px-3 py-1.5 text-[11.5px] font-medium text-white backdrop-blur-md">
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{listing.location}</span>
          </span>
        </div>
      </Link>
      <FavoriteButton className="absolute right-3 top-3" slug={listing.slug} />

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <Link
            className="line-clamp-2 font-display text-[15.5px] font-bold leading-snug text-foreground transition-colors hover:text-primary"
            href={`/properties/${listing.slug}`}
          >
            {listing.title}
          </Link>
          <span
            aria-hidden="true"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line text-muted transition-all duration-300 group-hover:border-primary group-hover:bg-primary group-hover:text-cream"
          >
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>

        <p className="tnum mt-3 font-display text-[22px] font-extrabold tracking-tight text-primary">{price}</p>
        <p className="tnum text-[11px] text-muted">{approx}</p>

        <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-line/70 pt-3.5 text-[12px] font-semibold text-foreground/80">
          {listing.beds > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface/80 px-2.5 py-1">
              <BedDouble className="h-3.5 w-3.5 text-muted" aria-hidden="true" /> {listing.beds}
            </span>
          )}
          {listing.baths > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface/80 px-2.5 py-1">
              <Bath className="h-3.5 w-3.5 text-muted" aria-hidden="true" /> {listing.baths}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface/80 px-2.5 py-1">
            <Ruler className="h-3.5 w-3.5 text-muted" aria-hidden="true" /> {listing.area} m²
          </span>
        </div>
      </div>
    </article>
  )
}
