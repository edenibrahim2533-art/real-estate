import type { Metadata } from "next"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { MapIntro } from "@/components/ee/map-intro"
import { MapSearch } from "@/components/ee/map-search"
import { listPublishedListings } from "@/lib/catalogue"
import { queryStringFrom, requireListingAccess } from "@/lib/public-access"

export const metadata: Metadata = {
  title: "Map search for properties in Addis Ababa | EthioEstate",
  description:
    "Explore verified homes for sale and rent across Addis Ababa on an interactive map. Filter by property type and open any listing in one click.",
}

type SearchParams = Promise<Record<string, string | string[] | undefined>>

export default async function MapSearchPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  await requireListingAccess(`/map${queryStringFrom(params)}`)
  const initialPurpose = params.purpose === "rent" ? "rent" : "sale"

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
        <MapIntro />

        <div className="mt-6">
          <MapSearch initialPurpose={initialPurpose} listings={await listPublishedListings()} />
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
