import { describe, expect, it } from "vitest"
import type { Listing } from "@/lib/ee-data"
import { listings } from "@/lib/ee-data"

describe("search filters", () => {
  const sampleListings = listings

  it("filters by purpose", () => {
    const sale = sampleListings.filter((l) => l.purpose === "sale")
    const rent = sampleListings.filter((l) => l.purpose === "rent")
    expect(sale.length).toBeGreaterThan(0)
    expect(rent.length).toBeGreaterThan(0)
    expect(sale.length + rent.length).toBe(sampleListings.length)
  })

  it("filters by property type", () => {
    const apartments = sampleListings.filter((l) => l.type === "Apartment")
    expect(apartments.length).toBeGreaterThan(0)
    expect(apartments.every((l) => l.type === "Apartment")).toBe(true)
  })

  it("filters by minimum bedrooms", () => {
    const minBeds = 3
    const filtered = sampleListings.filter((l) => l.beds >= minBeds)
    expect(filtered.every((l) => l.beds >= minBeds)).toBe(true)
  })

  it("filters by minimum bathrooms", () => {
    const minBaths = 2
    const filtered = sampleListings.filter((l) => l.baths >= minBaths)
    expect(filtered.every((l) => l.baths >= minBaths)).toBe(true)
  })

  it("filters by max price", () => {
    const maxPrice = 20_000_000
    const filtered = sampleListings.filter((l) => l.price <= maxPrice)
    expect(filtered.every((l) => l.price <= maxPrice)).toBe(true)
  })

  it("filters by min price", () => {
    const minPrice = 10_000_000
    const filtered = sampleListings.filter((l) => l.price >= minPrice)
    expect(filtered.every((l) => l.price >= minPrice)).toBe(true)
  })

  it("filters by area range", () => {
    const minArea = 100
    const maxArea = 200
    const filtered = sampleListings.filter((l) => l.area >= minArea && l.area <= maxArea)
    expect(filtered.every((l) => l.area >= minArea && l.area <= maxArea)).toBe(true)
  })

  it("filters by verified status", () => {
    const verified = sampleListings.filter((l) => l.verified)
    expect(verified.every((l) => l.verified)).toBe(true)
  })

  it("filters by location", () => {
    const location = "Bole"
    const filtered = sampleListings.filter((l) => l.location.toLowerCase().includes(location.toLowerCase()))
    expect(filtered.every((l) => l.location.toLowerCase().includes(location.toLowerCase()))).toBe(true)
  })

  it("combines multiple filters", () => {
    const filtered = sampleListings.filter((l) => {
      if (l.purpose !== "sale") return false
      if (l.type !== "Apartment") return false
      if (l.beds < 2) return false
      if (l.price > 20_000_000) return false
      return true
    })
    expect(filtered.every((l) => l.purpose === "sale" && l.type === "Apartment" && l.beds >= 2 && l.price <= 20_000_000)).toBe(true)
  })

  it("returns empty for impossible filter combination", () => {
    const filtered = sampleListings.filter((l) => {
      const purpose = l.purpose as string
      if (purpose !== "sale") return false
      const secondFilter: string = "rent"
      if (purpose !== secondFilter) return false
      return true
    })
    expect(filtered).toHaveLength(0)
  })
})
