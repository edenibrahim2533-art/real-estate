"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import {
  Bath,
  BedDouble,
  Building2,
  Grid2X2,
  Heart,
  List,
  MapPin,
  Ruler,
  Search,
  SlidersHorizontal,
} from "lucide-react"
import { ListingCard } from "@/components/ee/listing-card"
import { MarketplaceMap, type MapPin as MapPinData } from "@/components/ee/marketplace-map"
import { etb, listings as staticListings, type Listing, type ListingType } from "@/lib/ee-data"
import { cn } from "@/lib/utils"

const typeOptions: Array<{ label: string; value: ListingType; count: number }> = [
  { label: "Apartment", value: "Apartment", count: 642 },
  { label: "Villa", value: "Villa", count: 108 },
  { label: "House", value: "House", count: 237 },
  { label: "Commercial", value: "Commercial", count: 96 },
  { label: "Land", value: "Land", count: 201 },
]

const bedOptions = [
  { label: "1 Bedroom", value: 1, count: 164 },
  { label: "2 Bedrooms", value: 2, count: 385 },
  { label: "3 Bedrooms", value: 3, count: 453 },
  { label: "4+ Bedrooms", value: 4, count: 282 },
]

const priceOptions = [
  { label: "Any price", value: "" },
  { label: "Up to ETB 15M", value: "15000000" },
  { label: "ETB 15M – 30M", value: "30000000" },
  { label: "ETB 30M – 60M", value: "60000000" },
  { label: "Rent up to ETB 100K", value: "100000" },
  { label: "Rent up to ETB 300K", value: "300000" },
]

const selectClass =
  "h-11 w-full rounded-xl border border-line bg-white px-3 text-[13px] font-medium text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"

export interface SearchInitial {
  purpose?: string
  propertyType?: string
  location?: string
  minBedrooms?: string
  q?: string
}

export function SearchExperience({ initial, listings = staticListings }: { initial: SearchInitial; listings?: Listing[] }) {
  const [purpose, setPurpose] = useState(initial.purpose === "rent" ? "rent" : "sale")
  const [query, setQuery] = useState(initial.q ?? "")
  const [location, setLocation] = useState(initial.location || "Addis Ababa")
  const [types, setTypes] = useState<ListingType[]>(
    initial.propertyType ? ([initial.propertyType as ListingType].filter((t) => typeOptions.some((o) => o.value === t))) : []
  )
  const [minBeds, setMinBeds] = useState(Number(initial.minBedrooms) || 0)
  const [maxPrice, setMaxPrice] = useState("")
  const [verifiedOnly, setVerifiedOnly] = useState(true)
  const [sort, setSort] = useState("newest")
  const [view, setView] = useState<"grid" | "list">("grid")
  const [showFilters, setShowFilters] = useState(false)
  const [selected, setSelected] = useState<string | null>(null)

  const results = useMemo(() => {
    const term = query.trim().toLowerCase()
    const filtered = listings.filter((listing) => {
      if (listing.purpose !== purpose) return false
      if (types.length > 0 && !types.includes(listing.type)) return false
      if (minBeds > 0 && listing.beds < minBeds) return false
      if (maxPrice && listing.price > Number(maxPrice)) return false
      if (verifiedOnly && !listing.verified) return false
      if (location && location !== "Addis Ababa" && !listing.location.toLowerCase().includes(location.toLowerCase())) return false
      if (term && !`${listing.title} ${listing.location}`.toLowerCase().includes(term)) return false
      return true
    })
    return [...filtered].sort((a, b) => {
      if (sort === "price-asc") return a.price - b.price
      if (sort === "price-desc") return b.price - a.price
      if (sort === "area") return b.area - a.area
      return 0
    })
  }, [purpose, types, minBeds, maxPrice, verifiedOnly, location, query, sort])

  const pins: MapPinData[] = useMemo(
    () => results.map((listing) => ({ slug: listing.slug, label: etb(listing.price).replace("ETB ", "ETB "), lat: listing.lat, lng: listing.lng })),
    [results]
  )

  const toggleType = (value: ListingType) =>
    setTypes((current) => (current.includes(value) ? current.filter((item) => item !== value) : [...current, value]))

  return (
    <div>
      <div className="rounded-2xl border border-line bg-white p-3 shadow-card">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex rounded-xl bg-surface p-1" role="tablist" aria-label="Purpose">
            <button
              aria-selected={purpose === "sale"}
              className={cn(
                "inline-flex h-10 items-center gap-2 rounded-lg px-4 text-[13px] font-bold transition",
                purpose === "sale" ? "bg-primary text-cream shadow-pill" : "text-foreground/70"
              )}
              onClick={() => setPurpose("sale")}
              role="tab"
              type="button"
            >
              Buy
            </button>
            <button
              aria-selected={purpose === "rent"}
              className={cn(
                "inline-flex h-10 items-center gap-2 rounded-lg px-4 text-[13px] font-bold transition",
                purpose === "rent" ? "bg-primary text-cream shadow-pill" : "text-foreground/70"
              )}
              onClick={() => setPurpose("rent")}
              role="tab"
              type="button"
            >
              Rent
            </button>
          </div>

          <label className="flex h-11 min-w-[220px] flex-1 items-center gap-2 rounded-xl border border-line px-3">
            <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-muted" />
            <span className="sr-only">Search by area, project, landmark or property ID</span>
            <input
              className="w-full bg-transparent text-[13px] outline-none placeholder:text-muted/80"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by area, project, landmark or property ID..."
              value={query}
            />
          </label>

          <select aria-label="Location" className="h-11 w-[150px] rounded-xl border border-line bg-white px-3 text-[13px] font-medium" value={location} onChange={(event) => setLocation(event.target.value)}>
            <option>Addis Ababa</option>
            <option>Bole</option>
            <option>Kazanchis</option>
            <option>CMC</option>
            <option>Ayat</option>
            <option>Gerji</option>
            <option>Yeka</option>
            <option>Bishoftu</option>
          </select>

          <button
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-line px-3.5 text-[13px] font-semibold xl:hidden"
            onClick={() => setShowFilters((value) => !value)}
            type="button"
          >
            <SlidersHorizontal className="h-4 w-4" /> Filters
          </button>
        </div>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,360px)_minmax(0,236px)_minmax(0,1fr)]">
        <div className="relative order-1 h-[280px] overflow-hidden rounded-2xl border border-line bg-surface sm:h-[340px] xl:sticky xl:top-[84px] xl:h-[calc(100vh-112px)]">
          <MarketplaceMap onSelect={setSelected} pins={pins} selected={selected} className="absolute inset-0" />
          <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg bg-white/95 px-2.5 py-1.5 text-[11px] font-semibold text-foreground shadow">
            {results.length} listings on map
          </div>
        </div>

        <aside
          aria-label="Filters"
          className={cn(
            "order-2 rounded-2xl border border-line bg-white p-4 shadow-card xl:sticky xl:top-[84px] xl:block xl:h-fit",
            showFilters ? "block" : "hidden"
          )}
        >
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-[15px] font-bold">
              <SlidersHorizontal className="h-4 w-4" /> Filters
            </h2>
            <button
              className="text-[12px] font-semibold text-primary hover:underline"
              onClick={() => {
                setTypes([])
                setMinBeds(0)
                setMaxPrice("")
                setLocation("Addis Ababa")
                setQuery("")
              }}
              type="button"
            >
              Reset
            </button>
          </div>

          <fieldset className="mt-4">
            <legend className="mb-2 flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wide text-muted">
              <Building2 className="h-3.5 w-3.5" /> Property Type
            </legend>
            <div className="space-y-1.5">
              {typeOptions.map((option) => (
                <label className="flex cursor-pointer items-center gap-2 text-[13px] text-foreground/85" key={option.value}>
                  <input
                    checked={types.includes(option.value)}
                    className="h-4 w-4 rounded border-line accent-[#14523c]"
                    onChange={() => toggleType(option.value)}
                    type="checkbox"
                  />
                  {option.label}
                  <span className="ml-auto text-[11.5px] text-muted">({option.count})</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="mt-4 border-t border-line pt-4">
            <p className="mb-2 text-[12px] font-bold uppercase tracking-wide text-muted">Price Range</p>
            <select aria-label="Price range" className={selectClass} value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)}>
              {priceOptions.map((option) => (
                <option key={option.label} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-4 border-t border-line pt-4">
            <p className="mb-2 flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wide text-muted">
              <BedDouble className="h-3.5 w-3.5" /> Bedrooms
            </p>
            <div className="space-y-1.5">
              {bedOptions.map((option) => (
                <label className="flex cursor-pointer items-center gap-2 text-[13px] text-foreground/85" key={option.value}>
                  <input
                    checked={minBeds === option.value}
                    className="h-4 w-4 rounded border-line accent-[#14523c]"
                    name="min-beds"
                    onChange={() => setMinBeds(minBeds === option.value ? 0 : option.value)}
                    type="checkbox"
                  />
                  {option.label}
                  <span className="ml-auto text-[11.5px] text-muted">({option.count})</span>
                </label>
              ))}
            </div>
          </div>

          <div className="mt-4 border-t border-line pt-4">
            <p className="mb-2 text-[12px] font-bold uppercase tracking-wide text-muted">Listing Freshness</p>
            <label className="flex cursor-pointer items-center gap-2 text-[13px] text-foreground/85">
              <input checked={verifiedOnly} className="h-4 w-4 rounded border-line accent-[#14523c]" onChange={(event) => setVerifiedOnly(event.target.checked)} type="checkbox" />
              Verified listings only
              <span className="ml-auto text-[11.5px] text-muted">(418)</span>
            </label>
          </div>
        </aside>

        <section aria-label="Search results" className="order-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-[22px] font-extrabold text-foreground">
                {results.length} Properties in {location === "Addis Ababa" ? "Addis Ababa" : location}
              </h1>
              <p className="mt-0.5 text-[12.5px] text-muted">
                {purpose === "rent" ? "For rent" : "For sale"} · verified owners, Carta-checked titles
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select aria-label="Sort results" className="h-10 rounded-xl border border-line bg-white px-3 text-[12.5px] font-semibold" value={sort} onChange={(event) => setSort(event.target.value)}>
                <option value="newest">Sort: Newest</option>
                <option value="price-asc">Price: Low to high</option>
                <option value="price-desc">Price: High to low</option>
                <option value="area">Largest area</option>
              </select>
              <div className="flex rounded-xl border border-line bg-white p-1">
                <button
                  aria-label="Grid view"
                  aria-pressed={view === "grid"}
                  className={cn("grid h-8 w-8 place-items-center rounded-lg", view === "grid" ? "bg-primary text-cream" : "text-muted")}
                  onClick={() => setView("grid")}
                  type="button"
                >
                  <Grid2X2 className="h-4 w-4" />
                </button>
                <button
                  aria-label="List view"
                  aria-pressed={view === "list"}
                  className={cn("grid h-8 w-8 place-items-center rounded-lg", view === "list" ? "bg-primary text-cream" : "text-muted")}
                  onClick={() => setView("list")}
                  type="button"
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {results.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-line bg-white px-6 py-14 text-center">
              <p className="font-display text-[17px] font-bold text-foreground">No properties match these filters</p>
              <p className="mt-1.5 text-[13px] text-muted">Try widening the price range or clearing a property type.</p>
              <button
                className="mt-4 inline-flex h-10 items-center rounded-xl bg-primary px-4 text-[13px] font-bold text-cream"
                onClick={() => {
                  setTypes([])
                  setMinBeds(0)
                  setMaxPrice("")
                }}
                type="button"
              >
                Clear filters
              </button>
            </div>
          ) : view === "grid" ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {results.map((listing) => (
                <ListingCard key={listing.slug} listing={listing} />
              ))}
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {results.map((listing) => (
                <li key={listing.slug}>
                  <Link
                    className="grid gap-4 rounded-2xl border border-line bg-white p-3 shadow-card transition hover:shadow-lift sm:grid-cols-[210px_1fr]"
                    href={`/properties/${listing.slug}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img alt={listing.title} className="h-36 w-full rounded-xl object-cover" src={listing.image} />
                    <div className="min-w-0 py-1">
                      <div className="flex items-start justify-between gap-3">
                        <p className="font-display text-[16px] font-bold text-foreground">{listing.title}</p>
                        <Heart className="h-4 w-4 shrink-0 text-muted" />
                      </div>
                      <p className="mt-1 flex items-center gap-1 text-[12.5px] text-muted">
                        <MapPin className="h-3.5 w-3.5" /> {listing.location}
                      </p>
                      <p className="mt-2.5 font-display text-[18px] font-extrabold text-primary">
                        {etb(listing.price)}
                        {listing.purpose === "rent" && <span className="text-[12px] font-semibold text-muted"> /mo</span>}
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-4 text-[12px] text-foreground/80">
                        <span className="inline-flex items-center gap-1.5">
                          <BedDouble className="h-4 w-4 text-muted" /> {listing.beds}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Bath className="h-4 w-4 text-muted" /> {listing.baths}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Ruler className="h-4 w-4 text-muted" /> {listing.area} m²
                        </span>
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
