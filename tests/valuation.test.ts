import { describe, expect, it } from "vitest"
import { computeValuation, median, pricePerSqm, rentalYield } from "@/lib/valuation-math"

const comps = [
  { id: "a", title: "A", subcity: "Bole", neighborhood: "Bole", priceEtb: 12_000_000, areaSqm: 120, pricePerSqm: 100_000, purpose: "sale" },
  { id: "b", title: "B", subcity: "Bole", neighborhood: "Bole", priceEtb: 14_000_000, areaSqm: 100, pricePerSqm: 140_000, purpose: "sale" },
  { id: "c", title: "C", subcity: "Bole", neighborhood: "Bole", priceEtb: 9_000_000, areaSqm: 100, pricePerSqm: 90_000, purpose: "sale" },
]

describe("valuation math", () => {
  it("computes and guards price per square metre", () => {
    expect(pricePerSqm(12_000_000, 120)).toBe(100_000)
    expect(pricePerSqm(12_000_000, 0)).toBe(0)
  })

  it("computes median for odd and even lengths", () => {
    expect(median([90_000, 100_000, 140_000])).toBe(100_000)
    expect(median([1, 2, 3, 4])).toBe(3)
    expect(median([])).toBe(0)
  })

  it("values a unit from the comparable median with a ±10% range", () => {
    const result = computeValuation({ priceEtb: 11_000_000, areaSqm: 100, purpose: "sale" }, comps)
    expect(result.medianPricePerSqm).toBe(100_000)
    expect(result.suggestedPriceEtb).toBe(10_000_000)
    expect(result.lowEstimateEtb).toBe(9_000_000)
    expect(result.highEstimateEtb).toBe(11_000_000)
    expect(result.comparableCount).toBe(3)
    expect(result.pricePerSqm).toBe(110_000)
    expect(result.pricePositionPct).toBe(10)
  })

  it("falls back to the asking price when there are no comparables", () => {
    const result = computeValuation({ priceEtb: 5_000_000, areaSqm: 100, purpose: "sale" }, [])
    expect(result.suggestedPriceEtb).toBe(5_000_000)
    expect(result.comparableCount).toBe(0)
  })

  it("computes gross and net rental yield", () => {
    const y = rentalYield(420_000, 7_000_000)
    expect(y.grossYieldPct).toBe(6)
    expect(y.netYieldPct).toBe(5.1)
    expect(y.paybackYears).toBeCloseTo(16.7, 1)
    expect(rentalYield(0, 7_000_000).grossYieldPct).toBe(0)
  })
})
