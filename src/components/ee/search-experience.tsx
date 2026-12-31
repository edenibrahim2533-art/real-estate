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
import { useTranslation } from "@/i18n-context"
import { etb, listings as staticListings, type Listing, type ListingType } from "@/lib/ee-data"
import { cn } from "@/lib/utils"

const typeOptions: Array<{ labelKey: string; value: ListingType; count: number }> = [
  { labelKey: "typeApartment", value: "Apartment", count: 642 },
  { labelKey: "typeVilla", value: "Villa", count: 108 },
  { labelKey: "typeHouse", value: "House", count: 237 },
  { labelKey: "typeCommercial", value: "Commercial", count: 96 },
  { labelKey: "typeLand", value: "Land", count: 201 },
]

const bedOptions = [
  { labelKey: "beds1", value: 1, count: 164 },
  { labelKey: "beds2", value: 2, count: 385 },
  { labelKey: "beds3", value: 3, count: 453 },
  { labelKey: "beds4", value: 4, count: 282 },
]

const priceOptions = [
  { labelKey: "priceAny", value: "" },
  { labelKey: "priceUpTo15m", value: "15000000" },
  { labelKey: "price15mTo30m", value: "30000000" },
  { labelKey: "price30mTo60m", value: "60000000" },
  { labelKey: "priceRent100k", value: "100000" },
  { labelKey: "priceRent300k", value: "300000" },
]

const bathroomOptions = [
  { labelKey: "baths1", value: 1, count: 164 },
  { labelKey: "baths2", value: 2, count: 385 },
  { labelKey: "baths3", value: 3, count: 453 },
  { labelKey: "baths4", value: 4, count: 282 },
]

const areaOptions = [
  { labelKey: "areaUpTo50", value: "50" },
  { labelKey: "area50To100", value: "100" },
  { labelKey: "area100To150", value: "150" },
  { labelKey: "areaOver150", value: "over150" },
]

const constructionOptions = [
  { labelKey: "statusUnderConstruction", value: "under_construction", count: 231 },
  { labelKey: "statusReadyToMoveIn", value: "ready_to_move_in", count: 317 },
  { labelKey: "statusResale", value: "resale", count: 412 },
]

const selectClass =
  "h-11 w-full rounded-xl border border-line bg-card px-3 text-[13px] font-medium text-foreground shadow-soft outline-none transition focus:border-primary/70 focus:ring-4 focus:ring-primary/10"

const checkboxClass = "h-4 w-4 rounded border-line accent-[rgb(var(--primary))]"

export interface SearchInitial {
  purpose?: string
  propertyType?: string
  location?: string
  minBedrooms?: string
  minBathrooms?: string
  maxPrice?: string
  area?: string
  furnished?: string
  constructionStatus?: string
  verifiedOnly?: boolean
  q?: string
}

export function SearchExperience({ initial, listings = staticListings }: { initial: SearchInitial; listings?: Listing[] }) {
  const { t } = useTranslation()
  const [purpose, setPurpose] = useState(initial.purpose === "rent" ? "rent" : "sale")
  const [query, setQuery] = useState(initial.q ?? "")
  const [location, setLocation] = useState(initial.location || "Addis Ababa")
  const [types, setTypes] = useState<ListingType[]>(
    initial.propertyType ? ([initial.propertyType as ListingType].filter((t) => typeOptions.some((o) => o.value === t))) : []
  )
  const [minBeds, setMinBeds] = useState(Number(initial.minBedrooms) || 0)
  const [minBaths, setMinBaths] = useState(Number(initial.minBathrooms) || 0)
  const [minPrice, setMinPrice] = useState("")
  const [maxPrice, setMaxPrice] = useState(initial.maxPrice ?? "")
  const [area, setArea] = useState(initial.area ?? "")
  const [furnished, setFurnished] = useState<boolean | null>(initial.furnished === "true" ? true : initial.furnished === "false" ? false : null)
  const [constructionStatus, setConstructionStatus] = useState<string | null>(initial.constructionStatus || null)
  const [has3d, setHas3d] = useState(false)
  const [has360, setHas360] = useState(false)
  const [hasVideo, setHasVideo] = useState(false)
  const [hasFloorPlan, setHasFloorPlan] = useState(false)
  const [verifiedOnly, setVerifiedOnly] = useState(initial.verifiedOnly !== false)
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
      if (minBaths > 0 && listing.baths < minBaths) return false
      if (minPrice && listing.price < Number(minPrice)) return false
      if (maxPrice && listing.price > Number(maxPrice)) return false
      if (area && area === "50" && listing.area > 50) return false
      if (area && area === "100" && (listing.area <= 50 || listing.area > 100)) return false
      if (area && area === "150" && (listing.area <= 100 || listing.area > 150)) return false
      if (area && area === "over150" && listing.area <= 150) return false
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
      <div className="ee-glass rounded-[26px] p-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-full border border-line/70 bg-surface/80 p-1" role="tablist" aria-label={t("searchAriaPurpose")}>
            <button
              aria-selected={purpose === "sale"}
              className={cn(
                "inline-flex h-9 items-center gap-2 rounded-full px-4 text-[13px] font-bold transition-all duration-300",
                purpose === "sale" ? "bg-deep text-cream shadow-pill" : "text-foreground/70 hover:text-foreground"
              )}
              onClick={() => setPurpose("sale")}
              role="tab"
              type="button"
            >
              {t("navBuy")}
            </button>
            <button
              aria-selected={purpose === "rent"}
              className={cn(
                "inline-flex h-9 items-center gap-2 rounded-full px-4 text-[13px] font-bold transition-all duration-300",
                purpose === "rent" ? "bg-deep text-cream shadow-pill" : "text-foreground/70 hover:text-foreground"
              )}
              onClick={() => setPurpose("rent")}
              role="tab"
              type="button"
            >
              {t("navRent")}
            </button>
          </div>

          <label className="flex h-11 min-w-[220px] flex-1 items-center gap-2 rounded-full border border-line/70 bg-card/80 px-4 transition focus-within:border-primary/40 focus-within:bg-card focus-within:shadow-soft">
            <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-muted" />
            <span className="sr-only">{t("searchPlaceholderLabel")}</span>
            <input
              className="w-full bg-transparent text-[13px] outline-none placeholder:text-muted/80"
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("searchPlaceholder")}
              value={query}
            />
          </label>

          <select aria-label={t("location")} className="h-11 w-[150px] rounded-full border border-line/70 bg-card/80 px-4 text-[13px] font-semibold" value={location} onChange={(event) => setLocation(event.target.value)}>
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
            className="inline-flex h-11 items-center gap-2 rounded-full border border-line/70 bg-card/80 px-4 text-[13px] font-semibold transition hover:border-primary/40 xl:hidden"
            onClick={() => setShowFilters((value) => !value)}
            type="button"
          >
            <SlidersHorizontal className="h-4 w-4" /> {t("searchFilters")}
          </button>
        </div>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,360px)_minmax(0,236px)_minmax(0,1fr)]">
        <div className="relative order-1 h-[280px] overflow-hidden rounded-3xl border border-line/80 bg-surface shadow-card sm:h-[340px] xl:sticky xl:top-[100px] xl:h-[calc(100vh-128px)]">
          <MarketplaceMap onSelect={setSelected} pins={pins} selected={selected} className="absolute inset-0" />
          <div className="ee-glass pointer-events-none absolute bottom-3 left-3 rounded-full px-3.5 py-1.5 text-[11px] font-semibold text-foreground">
            {t("searchListingsOnMap", { count: results.length })}
          </div>
        </div>

        <aside
          aria-label={t("searchFilters")}
          className={cn(
            "order-2 rounded-3xl border border-line/80 bg-card p-5 shadow-card xl:sticky xl:top-[100px] xl:block xl:h-fit",
            showFilters ? "block" : "hidden"
          )}
        >
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2.5 font-display text-[16px] font-bold tracking-tight">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-brandsoft text-primary">
                <SlidersHorizontal className="h-4 w-4" />
              </span>
              {t("searchFilters")}
            </h2>
            <button
              className="text-[12px] font-semibold text-primary hover:underline"
              onClick={() => {
                setTypes([])
                setMinBeds(0)
                setMinBaths(0)
                setMinPrice("")
                setMaxPrice("")
                setArea("")
                setFurnished(null)
                setConstructionStatus(null)
                setHas3d(false)
                setHas360(false)
                setHasVideo(false)
                setHasFloorPlan(false)
                setLocation("Addis Ababa")
                setQuery("")
              }}
              type="button"
            >
              {t("searchReset")}
            </button>
          </div>

          <fieldset className="mt-4">
            <legend className="mb-2 flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wide text-muted">
              <Building2 className="h-3.5 w-3.5" /> {t("propertyType")}
            </legend>
            <div className="space-y-1.5">
              {typeOptions.map((option) => (
                <label className="flex cursor-pointer items-center gap-2.5 rounded-xl px-2 py-1.5 text-[13px] text-foreground/85 transition hover:bg-surface/70" key={option.value}>
                  <input
                    checked={types.includes(option.value)}
                    className={checkboxClass}
                    onChange={() => toggleType(option.value)}
                    type="checkbox"
                  />
                  {t(option.labelKey)}
                  <span className="tnum ml-auto text-[11.5px] text-muted">{option.count}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="mt-4 border-t border-line pt-4">
            <p className="mb-2 flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wide text-muted">
              <Bath className="h-3.5 w-3.5" /> {t("bathrooms")}
            </p>
            <div className="space-y-0.5">
              {bathroomOptions.map((option) => (
                <label className="flex cursor-pointer items-center gap-2.5 rounded-xl px-2 py-1.5 text-[13px] text-foreground/85 transition hover:bg-surface/70" key={option.value}>
                  <input
                    checked={minBaths === option.value}
                    className={checkboxClass}
                    name="min-baths"
                    onChange={() => setMinBaths(minBaths === option.value ? 0 : option.value)}
                    type="checkbox"
                  />
                  {t("bathsLabel", { count: option.value })}
                  <span className="tnum ml-auto text-[11.5px] text-muted">{option.count}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="mt-4 border-t border-line pt-4">
            <p className="mb-2 text-[12px] font-bold uppercase tracking-wide text-muted">{t("priceRange")}</p>
            <div className="grid grid-cols-2 gap-2">
              <input
                className="h-10 rounded-xl border border-line bg-card px-3 text-[12px]"
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder={t("minPrice")}
                type="number"
                value={minPrice}
              />
              <input
                className="h-10 rounded-xl border border-line bg-card px-3 text-[12px]"
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder={t("maxPrice")}
                type="number"
                value={maxPrice}
              />
            </div>
          </div>

          <div className="mt-4 border-t border-line pt-4">
            <p className="mb-2 text-[12px] font-bold uppercase tracking-wide text-muted">{t("furnished")}</p>
            <div className="flex gap-2">
              <button
                className={cn("flex-1 rounded-xl px-3 py-2 text-[12px] font-medium transition", furnished === true ? "bg-primary text-cream" : "border border-line bg-card text-foreground/70 hover:bg-surface")}
                onClick={() => setFurnished(furnished === true ? null : true)}
                type="button"
              >
                {t("furnishedYes")}
              </button>
              <button
                className={cn("flex-1 rounded-xl px-3 py-2 text-[12px] font-medium transition", furnished === false ? "bg-primary text-cream" : "border border-line bg-card text-foreground/70 hover:bg-surface")}
                onClick={() => setFurnished(furnished === false ? null : false)}
                type="button"
              >
                {t("furnishedNo")}
              </button>
            </div>
          </div>

          <div className="mt-4 border-t border-line pt-4">
            <p className="mb-2 text-[12px] font-bold uppercase tracking-wide text-muted">{t("constructionStatus")}</p>
            <select aria-label={t("constructionStatus")} className={selectClass} value={constructionStatus ?? ""} onChange={(e) => setConstructionStatus(e.target.value || null)}>
              <option value="">{t("any")}</option>
              {constructionOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {t(option.labelKey)}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-4 border-t border-line pt-4">
            <p className="mb-2 text-[12px] font-bold uppercase tracking-wide text-muted">{t("mediaAvailable")}</p>
            <div className="space-y-1.5">
              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl px-2 py-1.5 text-[13px] text-foreground/85 transition hover:bg-surface/70">
                <input checked={has3d} className={checkboxClass} onChange={(e) => setHas3d(e.target.checked)} type="checkbox" />
                {t("has3dModel")}
              </label>
              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl px-2 py-1.5 text-[13px] text-foreground/85 transition hover:bg-surface/70">
                <input checked={has360} className={checkboxClass} onChange={(e) => setHas360(e.target.checked)} type="checkbox" />
                {t("has360Tour")}
              </label>
              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl px-2 py-1.5 text-[13px] text-foreground/85 transition hover:bg-surface/70">
                <input checked={hasVideo} className={checkboxClass} onChange={(e) => setHasVideo(e.target.checked)} type="checkbox" />
                {t("hasVideo")}
              </label>
              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl px-2 py-1.5 text-[13px] text-foreground/85 transition hover:bg-surface/70">
                <input checked={hasFloorPlan} className={checkboxClass} onChange={(e) => setHasFloorPlan(e.target.checked)} type="checkbox" />
                {t("hasFloorPlan")}
              </label>
            </div>
          </div>

          <div className="mt-4 border-t border-line pt-4">
            <p className="mb-2 text-[12px] font-bold uppercase tracking-wide text-muted">{t("searchPriceRange")}</p>
            <select aria-label={t("searchPriceRange")} className={selectClass} value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)}>
              {priceOptions.map((option) => (
                <option key={option.labelKey} value={option.value}>
                  {t(option.labelKey)}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-4 border-t border-line pt-4">
            <p className="mb-2 flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wide text-muted">
              <BedDouble className="h-3.5 w-3.5" /> {t("bedrooms")}
            </p>
            <div className="space-y-0.5">
              {bedOptions.map((option) => (
                <label className="flex cursor-pointer items-center gap-2.5 rounded-xl px-2 py-1.5 text-[13px] text-foreground/85 transition hover:bg-surface/70" key={option.value}>
                  <input
                    checked={minBeds === option.value}
                    className={checkboxClass}
                    name="min-beds"
                    onChange={() => setMinBeds(minBeds === option.value ? 0 : option.value)}
                    type="checkbox"
                  />
                  {t(option.labelKey)}
                  <span className="tnum ml-auto text-[11.5px] text-muted">{option.count}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="mt-4 border-t border-line pt-4">
            <p className="mb-2 text-[12px] font-bold uppercase tracking-wide text-muted">{t("searchFreshness")}</p>
            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl px-2 py-1.5 text-[13px] text-foreground/85 transition hover:bg-surface/70">
              <input checked={verifiedOnly} className={checkboxClass} onChange={(event) => setVerifiedOnly(event.target.checked)} type="checkbox" />
              {t("searchVerifiedOnly")}
              <span className="tnum ml-auto text-[11.5px] text-muted">418</span>
            </label>
          </div>
        </aside>

        <section aria-label="Search results" className="order-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-[24px] font-extrabold leading-tight text-foreground sm:text-[28px]">
                {t("searchResultsTitle", { count: results.length, location })}
              </h1>
              <p className="mt-1 text-[12.5px] text-muted">
                {t(purpose === "rent" ? "searchResultsSubtitleRent" : "searchResultsSubtitleSale")}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select aria-label={t("searchSortNewest")} className="h-10 rounded-full border border-line/70 bg-card px-4 text-[12.5px] font-semibold shadow-soft" value={sort} onChange={(event) => setSort(event.target.value)}>
                <option value="newest">{t("searchSortNewest")}</option>
                <option value="price-asc">{t("searchSortPriceAsc")}</option>
                <option value="price-desc">{t("searchSortPriceDesc")}</option>
                <option value="area">{t("searchSortArea")}</option>
              </select>
              <div className="flex rounded-full border border-line/70 bg-card p-1 shadow-soft">
                <button
                  aria-label={t("searchGridView")}
                  aria-pressed={view === "grid"}
                  className={cn("grid h-8 w-8 place-items-center rounded-full transition", view === "grid" ? "bg-deep text-cream shadow-pill" : "text-muted hover:text-foreground")}
                  onClick={() => setView("grid")}
                  type="button"
                >
                  <Grid2X2 className="h-4 w-4" />
                </button>
                <button
                  aria-label={t("searchListView")}
                  aria-pressed={view === "list"}
                  className={cn("grid h-8 w-8 place-items-center rounded-full transition", view === "list" ? "bg-deep text-cream shadow-pill" : "text-muted hover:text-foreground")}
                  onClick={() => setView("list")}
                  type="button"
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {results.length === 0 ? (
            <div className="mt-5 rounded-3xl border border-dashed border-line bg-card px-6 py-16 text-center">
              <p className="font-display text-[18px] font-bold text-foreground">{t("searchNoMatchTitle")}</p>
              <p className="mt-1.5 text-[13px] text-muted">{t("searchNoMatchBody")}</p>
              <button
                className="ee-btn ee-btn-primary mt-5 h-10 px-5 text-[13px]"
                onClick={() => {
                  setTypes([])
                  setMinBeds(0)
                  setMinBaths(0)
                  setMinPrice("")
                  setMaxPrice("")
                  setArea("")
                  setFurnished(null)
                  setConstructionStatus(null)
                  setHas3d(false)
                  setHas360(false)
                  setHasVideo(false)
                  setHasFloorPlan(false)
                }}
                type="button"
              >
                {t("searchClearFilters")}
              </button>
            </div>
          ) : view === "grid" ? (
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {results.map((listing) => (
                <ListingCard key={listing.slug} listing={listing} />
              ))}
            </div>
          ) : (
            <ul className="mt-5 space-y-3">
              {results.map((listing) => (
                <li key={listing.slug}>
                  <Link
                    className="ee-lift group grid gap-4 rounded-3xl border border-line/80 bg-card p-3 shadow-card sm:grid-cols-[210px_1fr]"
                    href={`/properties/${listing.slug}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img alt={listing.title} className="h-36 w-full rounded-2xl object-cover" src={listing.image} />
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
                        {listing.purpose === "rent" && <span className="text-[12px] font-semibold text-muted"> {t("perMonthShort")}</span>}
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
