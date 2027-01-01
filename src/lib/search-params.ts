import type { PropertyFilters, PropertySortKey } from "./data-store"

export const SEARCH_PAGE_SIZE = 12

export interface SearchState {
  purpose: string
  propertyType: string
  location: string
  region: string
  subcity: string
  neighborhood: string
  q: string
  minPrice: string
  maxPrice: string
  minBedrooms: string
  minBathrooms: string
  area: string
  furnished: string
  constructionStatus: string
  has3d: boolean
  has360: boolean
  hasVideo: boolean
  hasFloorPlan: boolean
  verifiedOnly: boolean
  sort: string
  page: number
}

export type SearchParamRecord = Record<string, string | string[] | undefined>

const clean = (value: string) => value.trim().slice(0, 120)

function first(record: SearchParamRecord, key: string): string {
  const value = record[key]
  if (Array.isArray(value)) return typeof value[0] === "string" ? value[0] : ""
  return typeof value === "string" ? value : ""
}

function numeric(value: string): number | undefined {
  if (!value) return undefined
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined
}

export function areaRange(area: string): { minArea?: number; maxArea?: number } {
  if (area === "50") return { maxArea: 50 }
  if (area === "100") return { minArea: 51, maxArea: 100 }
  if (area === "150") return { minArea: 101, maxArea: 150 }
  if (area === "over150") return { minArea: 151 }
  return {}
}

export function parseSearchState(input: SearchParamRecord): SearchState {
  const pageRaw = numeric(first(input, "page"))
  const page = pageRaw && pageRaw >= 1 ? Math.floor(pageRaw) : 1
  const purpose = first(input, "purpose") === "rent" ? "rent" : "sale"
  const furnishedRaw = first(input, "furnished")
  const furnished = furnishedRaw === "true" || furnishedRaw === "false" ? furnishedRaw : ""
  const verifiedRaw = first(input, "verifiedOnly")
  const sortRaw = first(input, "sort")
  const sort = ["newest", "price-asc", "price-desc", "area"].includes(sortRaw) ? sortRaw : "newest"
  return {
    purpose,
    propertyType: clean(first(input, "propertyType")),
    location: clean(first(input, "location")),
    region: clean(first(input, "region")),
    subcity: clean(first(input, "subcity")),
    neighborhood: clean(first(input, "neighborhood")),
    q: clean(first(input, "q")),
    minPrice: clean(first(input, "minPrice")),
    maxPrice: clean(first(input, "maxPrice")),
    minBedrooms: clean(first(input, "minBedrooms")),
    minBathrooms: clean(first(input, "minBathrooms")),
    area: ["50", "100", "150", "over150"].includes(first(input, "area")) ? first(input, "area") : "",
    furnished,
    constructionStatus: ["under_construction", "ready_to_move_in", "resale"].includes(first(input, "constructionStatus"))
      ? first(input, "constructionStatus")
      : "",
    has3d: first(input, "has3d") === "true",
    has360: first(input, "has360") === "true",
    hasVideo: first(input, "hasVideo") === "true",
    hasFloorPlan: first(input, "hasFloorPlan") === "true",
    verifiedOnly: verifiedRaw !== "false",
    sort,
    page,
  }
}

export function normalizePropertyType(value: string): string | undefined {
  const normalized = value.trim().toLowerCase()
  return ["house", "apartment", "condo", "land", "commercial", "villa"].includes(normalized) ? normalized : undefined
}

export function filtersFromState(state: SearchState): PropertyFilters {
  const sortBy: PropertySortKey = state.sort === "price-asc" || state.sort === "price-desc" ? "priceEtb" : state.sort === "area" ? "areaSqm" : "createdAt"
  let sortDir: "asc" | "desc" = "desc"
  if (state.sort === "price-asc") sortDir = "asc"
  const range = areaRange(state.area)
  const minBedrooms = numeric(state.minBedrooms)
  const minBathrooms = numeric(state.minBathrooms)
  return {
    status: "published",
    purpose: state.purpose === "rent" ? "rent" : "sale",
    propertyType: normalizePropertyType(state.propertyType),
    location: state.location || undefined,
    region: state.region || undefined,
    subcity: state.subcity || undefined,
    neighborhood: state.neighborhood || undefined,
    q: state.q || undefined,
    minPrice: numeric(state.minPrice),
    maxPrice: numeric(state.maxPrice),
    minBedrooms: minBedrooms !== undefined && minBedrooms > 0 ? minBedrooms : undefined,
    minBathrooms: minBathrooms !== undefined && minBathrooms > 0 ? minBathrooms : undefined,
    minArea: range.minArea,
    maxArea: range.maxArea,
    furnished: state.furnished === "true" ? true : state.furnished === "false" ? false : undefined,
    constructionStatus: state.constructionStatus || undefined,
    has3d: state.has3d || undefined,
    has360: state.has360 || undefined,
    hasVideo: state.hasVideo || undefined,
    hasFloorPlan: state.hasFloorPlan || undefined,
    cartaVerified: state.verifiedOnly ? true : undefined,
    sortBy,
    sortDir,
    offset: (state.page - 1) * SEARCH_PAGE_SIZE,
    limit: SEARCH_PAGE_SIZE,
  }
}

export function searchQueryFromState(state: SearchState): string {
  const params = new URLSearchParams()
  const set = (key: string, value: string) => {
    if (value) params.set(key, value)
  }
  if (state.purpose === "rent") params.set("purpose", "rent")
  set("q", state.q)
  set("propertyType", state.propertyType)
  set("location", state.location)
  set("region", state.region)
  set("subcity", state.subcity)
  set("neighborhood", state.neighborhood)
  set("minPrice", state.minPrice)
  set("maxPrice", state.maxPrice)
  set("minBedrooms", state.minBedrooms)
  set("minBathrooms", state.minBathrooms)
  set("area", state.area)
  set("furnished", state.furnished)
  set("constructionStatus", state.constructionStatus)
  if (state.has3d) params.set("has3d", "true")
  if (state.has360) params.set("has360", "true")
  if (state.hasVideo) params.set("hasVideo", "true")
  if (state.hasFloorPlan) params.set("hasFloorPlan", "true")
  if (!state.verifiedOnly) params.set("verifiedOnly", "false")
  if (state.sort !== "newest") params.set("sort", state.sort)
  if (state.page > 1) params.set("page", String(state.page))
  return params.toString()
}

export function haversineKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180
  const dLat = toRad(bLat - aLat)
  const dLng = toRad(bLng - aLng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLng / 2) ** 2
  return 6371 * 2 * Math.asin(Math.min(1, Math.sqrt(h)))
}
