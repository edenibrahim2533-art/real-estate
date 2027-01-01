"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Bath,
  BedDouble,
  Building2,
  ChevronLeft,
  ChevronRight,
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
import { etb, type Listing, type ListingType } from "@/lib/ee-data"
import { searchQueryFromState, type SearchState } from "@/lib/search-params"
import { cn } from "@/lib/utils"

const typeOptions: Array<{ labelKey: string; value: ListingType }> = [
  { labelKey: "typeApartment", value: "Apartment" },
  { labelKey: "typeVilla", value: "Villa" },
  { labelKey: "typeHouse", value: "House" },
  { labelKey: "typeCommercial", value: "Commercial" },
  { labelKey: "typeLand", value: "Land" },
]

const bedOptions = [
  { labelKey: "beds1", value: 1 },
  { labelKey: "beds2", value: 2 },
  { labelKey: "beds3", value: 3 },
  { labelKey: "beds4", value: 4 },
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
  { labelKey: "baths1", value: 1 },
  { labelKey: "baths2", value: 2 },
  { labelKey: "baths3", value: 3 },
  { labelKey: "baths4", value: 4 },
]

const areaOptions = [
  { labelKey: "areaUpTo50", value: "50" },
  { labelKey: "area50To100", value: "100" },
  { labelKey: "area100To150", value: "150" },
  { labelKey: "areaOver150", value: "over150" },
]

const constructionOptions = [
  { labelKey: "statusUnderConstruction", value: "under_construction" },
  { labelKey: "statusReadyToMoveIn", value: "ready_to_move_in" },
  { labelKey: "statusResale", value: "resale" },
]

const selectClass =
  "h-11 w-full rounded-xl border border-line bg-card px-3 text-[13px] font-medium text-foreground shadow-soft outline-none transition focus:border-primary/70 focus:ring-4 focus:ring-primary/10"
const checkboxClass = "h-4 w-4 rounded border-line accent-[rgb(var(--primary))]"

type Patch = Partial<SearchState>

interface Props {
  initial: SearchState
  listings: Listing[]
  total: number
  pageCount: number
  locations: string[]
}

export function SearchExperience({ initial, listings, total, pageCount, locations }: Props) {
  const { t } = useTranslation()
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [state, setState] = useState<SearchState>(initial)
  const [queryText, setQueryText] = useState(initial.q)
  const [view, setView] = useState<"grid" | "list">("grid")
  const [showFilters, setShowFilters] = useState(false)
  const [selected, setSelected] = useState<string | null>(null)

  const apply = (patch: Patch) => {
    const next: SearchState = { ...state, ...patch }
    if (!("page" in patch)) next.page = 1
    setState(next)
    const qs = searchQueryFromState(next)
    startTransition(() => {
      router.push(qs ? `/search?${qs}` : "/search", { scroll: false })
    })
  }

  const reset = () => {
    setQueryText("")
    apply({
      propertyType: "",
      location: "",
      region: "",
      subcity: "",
      neighborhood: "",
      q: "",
      minPrice: "",
      maxPrice: "",
      minBedrooms: "",
      minBathrooms: "",
      area: "",
      furnished: "",
      constructionStatus: "",
      has3d: false,
      has360: false,
      hasVideo: false,
      hasFloorPlan: false,
      verifiedOnly: true,
      sort: "newest",
    })
  }

  const toggleType = (value: ListingType) =>
    apply({ propertyType: state.propertyType === value ? "" : value })

  const pins: MapPinData[] = listings.map((listing) => ({
    slug: listing.slug,
    label: etb(listing.price),
    lat: listing.lat,
    lng: listing.lng,
  }))

  const locationLabel = state.location || state.subcity || state.region || state.neighborhood || state.q
  const resultsTitle = locationLabel
    ? t("searchResultsTitle", { count: total, location: locationLabel })
    : t("searchResultsTitleAll", { count: total })

  return (
    <div className={cn(pending && "opacity-70 transition-opacity")}>
      <form
        className="ee-glass rounded-[26px] p-2.5"
        onSubmit={(event) => {
          event.preventDefault()
          apply({ q: queryText.trim() })
        }}
      >
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-full border border-line/70 bg-surface/80 p-1" role="tablist" aria-label={t("searchAriaPurpose")}>
            <button
              aria-selected={state.purpose === "sale"}
              className={cn(
                "inline-flex h-9 items-center gap-2 rounded-full px-4 text-[13px] font-bold transition-all duration-300",
                state.purpose === "sale" ? "bg-deep text-cream shadow-pill" : "text-foreground/70 hover:text-foreground",
              )}
              onClick={() => apply({ purpose: "sale" })}
              role="tab"
              type="button"
            >
              {t("navBuy")}
            </button>
            <button
              aria-selected={state.purpose === "rent"}
              className={cn(
                "inline-flex h-9 items-center gap-2 rounded-full px-4 text-[13px] font-bold transition-all duration-300",
                state.purpose === "rent" ? "bg-deep text-cream shadow-pill" : "text-foreground/70 hover:text-foreground",
              )}
              onClick={() => apply({ purpose: "rent" })}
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
              onChange={(event) => setQueryText(event.target.value)}
              placeholder={t("searchPlaceholder")}
              value={queryText}
            />
          </label>
          <button className="h-11 rounded-full bg-primary px-5 text-[13px] font-bold text-cream transition hover:bg-primary/90" type="submit">
            {t("search")}
          </button>

          <select
            aria-label={t("location")}
            className="h-11 w-[160px] rounded-full border border-line/70 bg-card/80 px-4 text-[13px] font-semibold"
            onChange={(event) => apply({ location: event.target.value })}
            value={state.location}
          >
            <option value="">{t("any")}</option>
            {state.location && !locations.includes(state.location) && <option value={state.location}>{state.location}</option>}
            {locations.map((location) => (
              <option key={location} value={location}>
                {location}
              </option>
            ))}
          </select>

          <button
            className="inline-flex h-11 items-center gap-2 rounded-full border border-line/70 bg-card/80 px-4 text-[13px] font-semibold transition hover:border-primary/40 xl:hidden"
            onClick={() => setShowFilters((value) => !value)}
            type="button"
          >
            <SlidersHorizontal className="h-4 w-4" /> {t("searchFilters")}
          </button>
        </div>
      </form>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,360px)_minmax(0,260px)_minmax(0,1fr)]">
        <div className="relative order-1 h-[280px] overflow-hidden rounded-3xl border border-line/80 bg-surface shadow-card sm:h-[340px] xl:sticky xl:top-[100px] xl:h-[calc(100vh-128px)]">
          <MarketplaceMap onSelect={setSelected} pins={pins} selected={selected} className="absolute inset-0" />
          <div className="ee-glass pointer-events-none absolute bottom-3 left-3 rounded-full px-3.5 py-1.5 text-[11px] font-semibold text-foreground">
            {t("searchListingsOnMap", { count: listings.length })}
          </div>
        </div>

        <aside
          aria-label={t("searchFilters")}
          className={cn(
            "order-2 rounded-3xl border border-line/80 bg-card p-5 shadow-card xl:sticky xl:top-[100px] xl:block xl:h-fit",
            showFilters ? "block" : "hidden",
          )}
        >
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2.5 font-display text-[16px] font-bold tracking-tight">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-brandsoft text-primary">
                <SlidersHorizontal className="h-4 w-4" />
              </span>
              {t("searchFilters")}
            </h2>
            <button className="text-[12px] font-semibold text-primary hover:underline" onClick={reset} type="button">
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
                  <input checked={state.propertyType === option.value} className={checkboxClass} onChange={() => toggleType(option.value)} type="checkbox" />
                  {t(option.labelKey)}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="mt-4 border-t border-line pt-4">
            <p className="mb-2 flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wide text-muted">
              <BedDouble className="h-3.5 w-3.5" /> {t("bedrooms")}
            </p>
            <div className="space-y-0.5">
              {bedOptions.map((option) => (
                <label className="flex cursor-pointer items-center gap-2.5 rounded-xl px-2 py-1.5 text-[13px] text-foreground/85 transition hover:bg-surface/70" key={option.value}>
                  <input
                    checked={state.minBedrooms === String(option.value)}
                    className={checkboxClass}
                    name="min-beds"
                    onChange={() => apply({ minBedrooms: state.minBedrooms === String(option.value) ? "" : String(option.value) })}
                    type="checkbox"
                  />
                  {t(option.labelKey)}
                </label>
              ))}
            </div>
          </div>

          <div className="mt-4 border-t border-line pt-4">
            <p className="mb-2 flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wide text-muted">
              <Bath className="h-3.5 w-3.5" /> {t("bathrooms")}
            </p>
            <div className="space-y-0.5">
              {bathroomOptions.map((option) => (
                <label className="flex cursor-pointer items-center gap-2.5 rounded-xl px-2 py-1.5 text-[13px] text-foreground/85 transition hover:bg-surface/70" key={option.value}>
                  <input
                    checked={state.minBathrooms === String(option.value)}
                    className={checkboxClass}
                    name="min-baths"
                    onChange={() => apply({ minBathrooms: state.minBathrooms === String(option.value) ? "" : String(option.value) })}
                    type="checkbox"
                  />
                  {t("bathsLabel", { count: option.value })}
                </label>
              ))}
            </div>
          </div>

          <div className="mt-4 border-t border-line pt-4">
            <p className="mb-2 text-[12px] font-bold uppercase tracking-wide text-muted">{t("area")}</p>
            <select aria-label={t("area")} className={selectClass} value={state.area} onChange={(e) => apply({ area: e.target.value })}>
              <option value="">{t("any")}</option>
              {areaOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {t(option.labelKey)}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-4 border-t border-line pt-4">
            <p className="mb-2 text-[12px] font-bold uppercase tracking-wide text-muted">{t("searchPriceRange")}</p>
            <select aria-label={t("searchPriceRange")} className={selectClass} value={state.maxPrice} onChange={(event) => apply({ maxPrice: event.target.value })}>
              {priceOptions.map((option) => (
                <option key={option.labelKey} value={option.value}>
                  {t(option.labelKey)}
                </option>
              ))}
            </select>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <input
                className="h-10 rounded-xl border border-line bg-card px-3 text-[12px]"
                min={0}
                onChange={(e) => apply({ minPrice: e.target.value })}
                placeholder={t("minPrice")}
                type="number"
                value={state.minPrice}
              />
              <input
                className="h-10 rounded-xl border border-line bg-card px-3 text-[12px]"
                min={0}
                onChange={(e) => apply({ maxPrice: e.target.value })}
                placeholder={t("maxPrice")}
                type="number"
                value={state.maxPrice}
              />
            </div>
          </div>

          <div className="mt-4 border-t border-line pt-4">
            <p className="mb-2 text-[12px] font-bold uppercase tracking-wide text-muted">{t("furnished")}</p>
            <div className="flex gap-2">
              <button
                className={cn("flex-1 rounded-xl px-3 py-2 text-[12px] font-medium transition", state.furnished === "true" ? "bg-primary text-cream" : "border border-line bg-card text-foreground/70 hover:bg-surface")}
                onClick={() => apply({ furnished: state.furnished === "true" ? "" : "true" })}
                type="button"
              >
                {t("furnishedYes")}
              </button>
              <button
                className={cn("flex-1 rounded-xl px-3 py-2 text-[12px] font-medium transition", state.furnished === "false" ? "bg-primary text-cream" : "border border-line bg-card text-foreground/70 hover:bg-surface")}
                onClick={() => apply({ furnished: state.furnished === "false" ? "" : "false" })}
                type="button"
              >
                {t("furnishedNo")}
              </button>
            </div>
          </div>

          <div className="mt-4 border-t border-line pt-4">
            <p className="mb-2 text-[12px] font-bold uppercase tracking-wide text-muted">{t("constructionStatus")}</p>
            <select aria-label={t("constructionStatus")} className={selectClass} value={state.constructionStatus} onChange={(e) => apply({ constructionStatus: e.target.value })}>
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
                <input checked={state.has3d} className={checkboxClass} onChange={(e) => apply({ has3d: e.target.checked })} type="checkbox" />
                {t("has3dModel")}
              </label>
              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl px-2 py-1.5 text-[13px] text-foreground/85 transition hover:bg-surface/70">
                <input checked={state.has360} className={checkboxClass} onChange={(e) => apply({ has360: e.target.checked })} type="checkbox" />
                {t("has360Tour")}
              </label>
              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl px-2 py-1.5 text-[13px] text-foreground/85 transition hover:bg-surface/70">
                <input checked={state.hasVideo} className={checkboxClass} onChange={(e) => apply({ hasVideo: e.target.checked })} type="checkbox" />
                {t("hasVideo")}
              </label>
              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl px-2 py-1.5 text-[13px] text-foreground/85 transition hover:bg-surface/70">
                <input checked={state.hasFloorPlan} className={checkboxClass} onChange={(e) => apply({ hasFloorPlan: e.target.checked })} type="checkbox" />
                {t("hasFloorPlan")}
              </label>
            </div>
          </div>

          <div className="mt-4 border-t border-line pt-4">
            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl px-2 py-1.5 text-[13px] text-foreground/85 transition hover:bg-surface/70">
              <input checked={state.verifiedOnly} className={checkboxClass} onChange={(event) => apply({ verifiedOnly: event.target.checked })} type="checkbox" />
              {t("searchVerifiedOnly")}
            </label>
          </div>
        </aside>

        <section aria-label="Search results" className="order-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-[24px] font-extrabold leading-tight text-foreground sm:text-[28px]">
                {resultsTitle}
              </h1>
              <p className="mt-1 text-[12.5px] text-muted">
                {t(state.purpose === "rent" ? "searchResultsSubtitleRent" : "searchResultsSubtitleSale")}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select
                aria-label={t("searchSortNewest")}
                className="h-10 rounded-full border border-line/70 bg-card px-4 text-[12.5px] font-semibold shadow-soft"
                value={state.sort}
                onChange={(event) => apply({ sort: event.target.value })}
              >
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

          {listings.length === 0 ? (
            <div className="mt-5 rounded-3xl border border-dashed border-line bg-card px-6 py-16 text-center">
              <p className="font-display text-[18px] font-bold text-foreground">{t("searchNoMatchTitle")}</p>
              <p className="mt-1.5 text-[13px] text-muted">{t("searchNoMatchBody")}</p>
              <button className="ee-btn ee-btn-primary mt-5 h-10 px-5 text-[13px]" onClick={reset} type="button">
                {t("searchClearFilters")}
              </button>
            </div>
          ) : view === "grid" ? (
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {listings.map((listing) => (
                <ListingCard key={listing.slug} listing={listing} />
              ))}
            </div>
          ) : (
            <ul className="mt-5 space-y-3">
              {listings.map((listing) => (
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

          {pageCount > 1 && (
            <nav aria-label="Pagination" className="mt-7 flex items-center justify-center gap-3">
              <button
                aria-label={t("searchPreviousPage")}
                className="grid h-10 w-10 place-items-center rounded-full border border-line bg-card text-foreground transition hover:border-primary/40 disabled:opacity-40"
                disabled={state.page <= 1}
                onClick={() => apply({ page: Math.max(1, state.page - 1) })}
                type="button"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="text-[13px] font-semibold text-foreground/80">
                {t("searchPageOf", { page: Math.min(state.page, pageCount), count: pageCount })}
              </span>
              <button
                aria-label={t("searchNextPage")}
                className="grid h-10 w-10 place-items-center rounded-full border border-line bg-card text-foreground transition hover:border-primary/40 disabled:opacity-40"
                disabled={state.page >= pageCount}
                onClick={() => apply({ page: Math.min(pageCount, state.page + 1) })}
                type="button"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </nav>
          )}
        </section>
      </div>
    </div>
  )
}
