import type { Metadata } from "next"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { SearchExperience } from "@/components/ee/search-experience"
import { listPublishedListings } from "@/lib/catalogue"

export const metadata: Metadata = {
  title: "Search properties in Addis Ababa | EthioEstate",
  description: "Browse verified apartments, villas, houses, commercial spaces and land across Addis Ababa on the map.",
}

type SearchParams = Promise<Record<string, string | string[] | undefined>>

export default async function SearchPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const pick = (key: string) => (typeof params[key] === "string" ? (params[key] as string) : "")

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
        <SearchExperience
          listings={await listPublishedListings()}
          initial={{
            purpose: pick("purpose"),
            propertyType: pick("propertyType"),
            location: pick("location"),
            minBedrooms: pick("minBedrooms"),
            minBathrooms: pick("minBathrooms"),
            maxPrice: pick("maxPrice"),
            area: pick("area"),
            furnished: pick("furnished"),
            constructionStatus: pick("constructionStatus"),
            verifiedOnly: pick("verifiedOnly") !== "false",
            q: pick("q"),
          }}
        />
      </main>
      <SiteFooter />
    </>
  )
}