import { NextResponse } from "next/server"
import { apiError } from "@/lib/api-helpers"
import { analyzeProperty, marketSummary, rentalYield } from "@/lib/valuation"

export async function GET(request: Request) {
  const url = new URL(request.url)
  const propertyId = url.searchParams.get("propertyId")
  if (propertyId) {
    const analysis = await analyzeProperty(propertyId)
    if (!analysis) return apiError("Property not found.", 404)
    return NextResponse.json({ analysis })
  }
  const subcity = url.searchParams.get("subcity") ?? undefined
  const summary = await marketSummary(subcity)
  const rent = Number(url.searchParams.get("annualRent"))
  const price = Number(url.searchParams.get("price"))
  return NextResponse.json({
    summary,
    yield: Number.isFinite(rent) && Number.isFinite(price) ? rentalYield(rent, price) : null,
  })
}
