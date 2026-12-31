import type { Metadata } from "next"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { SearchExperience } from "@/components/ee/search-experience"
import { listProperties } from "@/lib/data-store"
import { listingFromProperty } from "@/lib/property-details"

export const metadata: Metadata = {
  title: "Search properties in Addis Ababa | EthioEstate",
  description: "Browse verified apartments, villas, houses, commercial spaces and land across Addis Ababa on the map.",
}

type SearchParams = Promise<Record<string, string | string[] | undefined>>

export default async function SearchPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const pick = (key: string) => (typeof params[key] === "string" ? (params[key] as string) : "")

  const purpose = pick("purpose")
  const propertyType = pick("propertyType")
  const location = pick("location")
  const minBedrooms = pick("minBedrooms")
  const minBathrooms = pick("minBathrooms")
  const maxPrice = pick("maxPrice")
  const area = pick("area")
  const furnished = pick("furnished")
  const constructionStatus = pick("constructionStatus")
  const q = pick("q")

  const rows = await listProperties({
    status: "published",
    purpose: purpose || undefined,
    propertyType: propertyType ? (propertyType as any) : undefined,
    minBedrooms: minBedrooms ? Number(minBedrooms) : undefined,
    minBathrooms: minBathrooms ? Number(minBathrooms) : undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined,
    minArea: area === "50" ? undefined : area === "100" ? 51 : area === "150" ? 101 : area === "over150" ? 151 : undefined,
    maxArea: area === "50" ? 50 : area === "100" ? 100 : area === "150" ? 150 : undefined,
    q: q || location || undefined,
    sortBy: "createdAt",
    sortDir: "desc",
  })

  const listings = rows.map(listingFromProperty)

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
        <SearchExperience
          listings={listings}
          initial={{
            purpose: purpose,
            propertyType: propertyType,
            location: location,
            minBedrooms: minBedrooms,
            minBathrooms: minBathrooms,
            maxPrice: maxPrice,
            area: area,
            furnished: furnished,
            constructionStatus: constructionStatus,
            verifiedOnly: pick("verifiedOnly") !== "false",
            q: q,
          }}
        />
      </main>
      <SiteFooter />
    </>
  )
}