import { describe, expect, it } from "vitest"
import {
  SEARCH_PAGE_SIZE,
  areaRange,
  filtersFromState,
  haversineKm,
  parseSearchState,
  searchQueryFromState,
} from "@/lib/search-params"

describe("property search parameters", () => {
  it("defaults to sale listings, verified only, newest first, page 1", () => {
    const state = parseSearchState({})
    expect(state).toMatchObject({
      purpose: "sale",
      verifiedOnly: true,
      sort: "newest",
      page: 1,
      propertyType: "",
      furnished: "",
      has3d: false,
    })
  })

  it("parses all advanced location, property and media filters", () => {
    const state = parseSearchState({
      purpose: "rent",
      propertyType: "apartment",
      location: "Bole",
      region: "Addis Ababa",
      subcity: "Bole",
      neighborhood: "Atlas",
      q: "3 bedroom",
      minPrice: "20000",
      maxPrice: "90000",
      minBedrooms: "2",
      minBathrooms: "2",
      area: "150",
      furnished: "true",
      constructionStatus: "ready_to_move_in",
      has3d: "true",
      has360: "true",
      hasVideo: "true",
      hasFloorPlan: "true",
      verifiedOnly: "false",
      sort: "price-asc",
      page: "2",
    })
    expect(state).toMatchObject({
      purpose: "rent",
      propertyType: "apartment",
      location: "Bole",
      region: "Addis Ababa",
      subcity: "Bole",
      neighborhood: "Atlas",
      q: "3 bedroom",
      minPrice: "20000",
      maxPrice: "90000",
      minBedrooms: "2",
      minBathrooms: "2",
      area: "150",
      furnished: "true",
      constructionStatus: "ready_to_move_in",
      has3d: true,
      has360: true,
      hasVideo: true,
      hasFloorPlan: true,
      verifiedOnly: false,
      sort: "price-asc",
      page: 2,
    })

    const filters = filtersFromState(state)
    expect(filters).toMatchObject({
      status: "published",
      purpose: "rent",
      propertyType: "apartment",
      location: "Bole",
      region: "Addis Ababa",
      subcity: "Bole",
      neighborhood: "Atlas",
      q: "3 bedroom",
      minPrice: 20000,
      maxPrice: 90000,
      minBedrooms: 2,
      minBathrooms: 2,
      minArea: 101,
      maxArea: 150,
      furnished: true,
      constructionStatus: "ready_to_move_in",
      has3d: true,
      has360: true,
      hasVideo: true,
      hasFloorPlan: true,
      cartaVerified: undefined,
      sortBy: "priceEtb",
      sortDir: "asc",
      offset: SEARCH_PAGE_SIZE,
      limit: SEARCH_PAGE_SIZE,
    })
  })

  it("ignores invalid values and keeps a safe page number", () => {
    const state = parseSearchState({
      purpose: "lease",
      sort: "random",
      page: "-4",
      area: "huge",
      constructionStatus: "demolished",
      propertyType: "castle",
      minPrice: "not-a-number",
    })
    expect(state.purpose).toBe("sale")
    expect(state.sort).toBe("newest")
    expect(state.page).toBe(1)
    expect(state.area).toBe("")
    expect(state.constructionStatus).toBe("")
    expect(filtersFromState(state)).toMatchObject({
      purpose: "sale",
      propertyType: undefined,
      minPrice: undefined,
      offset: 0,
    })
  })

  it("normalizes display property types to database values", () => {
    expect(filtersFromState(parseSearchState({ propertyType: "Apartment" })).propertyType).toBe("apartment")
    expect(filtersFromState(parseSearchState({ propertyType: "Land" })).propertyType).toBe("land")
    expect(filtersFromState(parseSearchState({ propertyType: "castle" })).propertyType).toBeUndefined()
  })

  it("maps area ranges", () => {
    expect(areaRange("50")).toEqual({ maxArea: 50 })
    expect(areaRange("100")).toEqual({ minArea: 51, maxArea: 100 })
    expect(areaRange("150")).toEqual({ minArea: 101, maxArea: 150 })
    expect(areaRange("over150")).toEqual({ minArea: 151 })
    expect(areaRange("")).toEqual({})
  })

  it("round-trips state through the URL query", () => {
    const state = parseSearchState({
      purpose: "rent",
      q: "villa",
      location: "Yeka",
      propertyType: "villa",
      minBedrooms: "3",
      furnished: "false",
      hasVideo: "true",
      verifiedOnly: "false",
      sort: "area",
      page: "3",
    })
    const query = searchQueryFromState(state)
    const params: Record<string, string> = {}
    for (const [key, value] of new URLSearchParams(query)) params[key] = value
    expect(parseSearchState(params)).toEqual(state)
  })

  it("sorts by area when requested", () => {
    const filters = filtersFromState(parseSearchState({ sort: "area" }))
    expect(filters.sortBy).toBe("areaSqm")
  })

  it("computes distance between Addis Ababa points in kilometres", () => {
    const km = haversineKm(9.03, 38.74, 8.98, 38.8)
    expect(km).toBeGreaterThan(8)
    expect(km).toBeLessThan(12)
    expect(haversineKm(9.03, 38.74, 9.03, 38.74)).toBe(0)
  })
})
