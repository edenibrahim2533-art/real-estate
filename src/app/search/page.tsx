import type { Metadata } from "next"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { SearchExperience } from "@/components/ee/search-experience"
import { listProperties, listPropertiesPage } from "@/lib/data-store"
import { listingFromProperty } from "@/lib/property-details"
import { SEARCH_PAGE_SIZE, filtersFromState, parseSearchState } from "@/lib/search-params"
import { queryStringFrom, requireListingAccess } from "@/lib/public-access"

export const metadata: Metadata = {
  title: "Search properties in Addis Ababa | EthioEstate",
  description: "Browse verified apartments, villas, houses, commercial spaces and land across Addis Ababa on the map.",
}

type SearchParams = Promise<Record<string, string | string[] | undefined>>

export default async function SearchPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  // Login-first: keep the full search in the return URL.
  await requireListingAccess(`/search${queryStringFrom(params)}`)
  const state = parseSearchState(params)
  const filters = filtersFromState(state)
  const [{ properties, total }, published] = await Promise.all([
    listPropertiesPage(filters),
    listProperties({ status: "published", limit: 500, sortBy: "createdAt", sortDir: "desc" }),
  ])

  const listings = properties.map(listingFromProperty)
  const locations = Array.from(
    new Set(
      published
        .flatMap((property) => [property.location.subcity, property.location.city].filter(Boolean))
        .map((value) => value.trim())
        .filter(Boolean),
    ),
  ).sort((a, b) => a.localeCompare(b))
  const pageCount = Math.max(1, Math.ceil(total / SEARCH_PAGE_SIZE))

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
        <SearchExperience
          listings={listings}
          total={total}
          pageCount={pageCount}
          locations={locations}
          initial={state}
        />
      </main>
      <SiteFooter />
    </>
  )
}
