"use client"

import Link from "next/link"
import { Bath, BedDouble, Heart, MapPin, MoveUpRight, Ruler } from "lucide-react"
import { formatPrice } from "@/lib/format"
import { formatEthiopianLocality } from "@/lib/ethiopian-address"
import type { Property } from "@/lib/data-store"
import { useMarketplace } from "@/context/marketplace-context"

const typeLabels: Record<Property["propertyType"], string> = {
  house: "House",
  apartment: "Apartment",
  condo: "Condo",
  land: "Land",
  commercial: "Commercial",
  villa: "Villa",
}

export function PropertyCard({ property }: { property: Property }) {
  const { toggleFavorite, isFavorite } = useMarketplace()
  const saved = isFavorite(property.id)
  const image = property.images[0] || "/property-placeholder.svg"
  const location = formatEthiopianLocality(property.location)
  const price = formatPrice(property.priceEtb, property.priceUsd, property.purpose === "rent" ? " / month" : "")
  const detailHref = `/properties/${property.id}`

  return (
    <article className="group overflow-hidden rounded-[1.4rem] border border-border/80 bg-white transition duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-[0_24px_60px_-32px_rgba(22,51,40,0.28)]">
      <div className="relative m-2.5 overflow-hidden rounded-[1.05rem] bg-surface">
        <Link aria-label={`View ${property.title}`} href={detailHref}>
          <img
            alt={property.title}
            className="h-[230px] w-full object-cover transition duration-700 group-hover:scale-[1.04]"
            loading="lazy"
            src={image}
          />
        </Link>
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          <span className="rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-semibold text-secondary shadow-sm backdrop-blur">
            {property.purpose === "sale" ? "For sale" : "For rent"}
          </span>
          {property.cartaVerified && (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1.5 text-[11px] font-semibold text-white shadow-sm">
              <span aria-hidden="true">✓</span> Verified
            </span>
          )}
        </div>
        <button
          aria-label={saved ? "Remove from saved homes" : "Save home"}
          aria-pressed={saved}
          className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-white/95 text-secondary shadow-sm backdrop-blur transition hover:scale-105 hover:text-rose-600"
          onClick={() => toggleFavorite(property.id)}
          type="button"
        >
          <Heart className={`h-[18px] w-[18px] ${saved ? "fill-rose-500 text-rose-500" : ""}`} />
        </button>
      </div>

      <div className="px-4 pb-4 pt-1 sm:px-5 sm:pb-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-primary">{typeLabels[property.propertyType]}</p>
            <h3 className="mt-1 truncate text-base font-semibold tracking-tight text-secondary">
              <Link className="hover:text-primary" href={detailHref}>{property.title}</Link>
            </h3>
          </div>
          <Link
            aria-label={`Search listings near ${property.location.neighborhood}`}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-border text-secondary transition hover:border-primary hover:bg-primary hover:text-white"
            href={`/search?location=${encodeURIComponent(property.location.neighborhood)}`}
          >
            <MoveUpRight className="h-4 w-4" />
          </Link>
        </div>

        <p className="mt-2 flex items-center gap-1.5 truncate text-xs text-muted">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" />
          {location}
        </p>

        <div className="mt-4 flex items-center gap-4 border-t border-border/70 pt-3 text-xs font-medium text-muted">
          <span className="inline-flex items-center gap-1.5"><BedDouble className="h-4 w-4 text-secondary/70" />{property.bedrooms} beds</span>
          <span className="inline-flex items-center gap-1.5"><Bath className="h-4 w-4 text-secondary/70" />{property.bathrooms} baths</span>
          <span className="inline-flex items-center gap-1.5"><Ruler className="h-4 w-4 text-secondary/70" />{property.areaSqm} m²</span>
        </div>

        <div className="mt-4 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-medium uppercase tracking-wide text-muted">{property.purpose === "rent" ? "Monthly rent" : "Asking price"}</p>
            <p className="mt-1 truncate text-lg font-bold tracking-tight text-secondary">{price}</p>
          </div>
          <Link className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold text-primary transition hover:bg-surface" href={detailHref}>
            View home <MoveUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  )
}
