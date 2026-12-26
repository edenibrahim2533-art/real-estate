import { and, eq, ne } from "drizzle-orm"
import { db } from "@/lib/db"
import * as tables from "@/lib/db/schema"
import { computeValuation, pricePerSqm, rentalYield, type ComparableStat, type ValuationResult } from "@/lib/valuation-math"

export {
  computeValuation,
  median,
  pricePerSqm,
  rentalYield,
  type ComparableStat,
  type ValuationInput,
  type ValuationResult,
  type YieldResult,
} from "@/lib/valuation-math"

export async function analyzeProperty(propertyId: string): Promise<(ValuationResult & { propertyId: string; title: string }) | undefined> {
  const [property] = await db.select().from(tables.properties).where(eq(tables.properties.id, propertyId)).limit(1)
  if (!property) return undefined
  const rows = await db
    .select({
      id: tables.properties.id,
      title: tables.properties.title,
      priceEtb: tables.properties.priceEtb,
      areaSqm: tables.properties.areaSqm,
      purpose: tables.properties.purpose,
      location: tables.properties.location,
    })
    .from(tables.properties)
    .where(
      and(
        eq(tables.properties.status, "published"),
        eq(tables.properties.purpose, property.purpose),
        ne(tables.properties.id, property.id),
        eq(tables.properties.propertyType, property.propertyType),
      ),
    )
    .limit(50)
  const comparables: ComparableStat[] = rows
    .filter((row) => row.location?.subcity === property.location?.subcity && row.areaSqm > 0)
    .map((row) => ({
      id: row.id,
      title: row.title,
      subcity: row.location.subcity,
      neighborhood: row.location.neighborhood,
      priceEtb: Number(row.priceEtb),
      areaSqm: row.areaSqm,
      pricePerSqm: pricePerSqm(Number(row.priceEtb), row.areaSqm),
      purpose: row.purpose,
    }))
  const valuation = computeValuation(
    { priceEtb: Number(property.priceEtb), areaSqm: property.areaSqm, purpose: property.purpose as "sale" | "rent" },
    comparables,
  )
  return { propertyId: property.id, title: property.title, ...valuation }
}

export interface MarketSummary {
  subcity: string
  saleCount: number
  rentCount: number
  avgSalePricePerSqm: number
  avgRentEtb: number
  avgSalePriceEtb: number
  rentalYieldPct: number
}

/** Sub-city market summary used by the intelligence dashboards. */
export async function marketSummary(subcity?: string): Promise<MarketSummary[]> {
  const rows = await db
    .select({
      location: tables.properties.location,
      purpose: tables.properties.purpose,
      priceEtb: tables.properties.priceEtb,
      areaSqm: tables.properties.areaSqm,
    })
    .from(tables.properties)
    .where(eq(tables.properties.status, "published"))
    .limit(1000)
  const groups = new Map<string, { salePrices: number[]; salePerSqm: number[]; rents: number[] }>()
  for (const row of rows) {
    const area = row.location?.subcity?.trim() || "Addis Ababa"
    if (subcity && area.toLowerCase() !== subcity.trim().toLowerCase()) continue
    const group = groups.get(area) ?? { salePrices: [], salePerSqm: [], rents: [] }
    if (row.purpose === "rent") group.rents.push(Number(row.priceEtb))
    else {
      group.salePrices.push(Number(row.priceEtb))
      if (row.areaSqm > 0) group.salePerSqm.push(pricePerSqm(Number(row.priceEtb), row.areaSqm))
    }
    groups.set(area, group)
  }
  const avg = (values: number[]) => (values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : 0)
  return [...groups.entries()]
    .map(([area, group]) => {
      const avgSalePriceEtb = avg(group.salePrices)
      const avgRentEtb = avg(group.rents)
      const yieldCalc = rentalYield(avgRentEtb * 12, avgSalePriceEtb)
      return {
        subcity: area,
        saleCount: group.salePrices.length,
        rentCount: group.rents.length,
        avgSalePricePerSqm: avg(group.salePerSqm),
        avgRentEtb,
        avgSalePriceEtb,
        rentalYieldPct: yieldCalc.grossYieldPct,
      }
    })
    .sort((a, b) => b.saleCount + b.rentCount - (a.saleCount + a.rentCount))
}
