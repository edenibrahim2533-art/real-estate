export interface ValuationInput {
  priceEtb: number
  areaSqm: number
  purpose: "sale" | "rent"
}

export interface ComparableStat {
  id: string
  title: string
  subcity: string
  neighborhood: string
  priceEtb: number
  areaSqm: number
  pricePerSqm: number
  purpose: string
}

export interface ValuationResult {
  pricePerSqm: number
  comparableCount: number
  averagePricePerSqm: number
  medianPricePerSqm: number
  lowEstimateEtb: number
  highEstimateEtb: number
  suggestedPriceEtb: number
  pricePositionPct: number
  comparables: ComparableStat[]
}

export interface YieldResult {
  annualRentEtb: number
  grossYieldPct: number
  netYieldPct: number
  paybackYears: number
}

export function pricePerSqm(priceEtb: number, areaSqm: number): number {
  if (!Number.isFinite(priceEtb) || !Number.isFinite(areaSqm) || areaSqm <= 0) return 0
  return Math.round(priceEtb / areaSqm)
}

export function median(values: number[]): number {
  if (values.length === 0) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 0 ? Math.round((sorted[middle - 1] + sorted[middle]) / 2) : sorted[middle]
}

/** Gross/net rental yield; net assumes 15% vacancy, management and maintenance costs. */
export function rentalYield(annualRentEtb: number, salePriceEtb: number, costRatio = 0.15): YieldResult {
  if (salePriceEtb <= 0 || annualRentEtb <= 0) {
    return { annualRentEtb, grossYieldPct: 0, netYieldPct: 0, paybackYears: 0 }
  }
  const grossYieldPct = Math.round((annualRentEtb / salePriceEtb) * 1000) / 10
  const netYieldPct = Math.round((annualRentEtb * (1 - costRatio) / salePriceEtb) * 1000) / 10
  return {
    annualRentEtb,
    grossYieldPct,
    netYieldPct,
    paybackYears: Math.round((salePriceEtb / annualRentEtb) * 10) / 10,
  }
}

/** Pure valuation: compares a unit against comparables of the same sub-city and purpose. */
export function computeValuation(input: ValuationInput, comparableRows: ComparableStat[]): ValuationResult {
  const target = pricePerSqm(input.priceEtb, input.areaSqm)
  const perSqm = comparableRows.map((row) => row.pricePerSqm).filter((value) => value > 0)
  const average = perSqm.length ? Math.round(perSqm.reduce((sum, value) => sum + value, 0) / perSqm.length) : target
  const med = median(perSqm)
  const basis = med || average || target
  const low = Math.round(basis * 0.9 * input.areaSqm)
  const high = Math.round(basis * 1.1 * input.areaSqm)
  const suggested = Math.round(basis * input.areaSqm)
  const variance = med > 0 ? ((target - med) / med) * 100 : 0
  return {
    pricePerSqm: target,
    comparableCount: comparableRows.length,
    averagePricePerSqm: average,
    medianPricePerSqm: med,
    lowEstimateEtb: low,
    highEstimateEtb: high,
    suggestedPriceEtb: suggested,
    pricePositionPct: Math.round(variance * 10) / 10,
    comparables: comparableRows,
  }
}
