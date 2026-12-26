import type { Metadata } from "next"
import Link from "next/link"
import { Map as MapIcon, SlidersHorizontal } from "lucide-react"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { MapSearch } from "@/components/ee/map-search"
import { listPublishedListings } from "@/lib/catalogue"

export const metadata: Metadata = {
  title: "Map search for properties in Addis Ababa | EthioEstate",
  description:
    "Explore verified homes for sale and rent across Addis Ababa on an interactive map. Filter by property type and open any listing in one click.",
}

type SearchParams = Promise<Record<string, string | string[] | undefined>>

export default async function MapSearchPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const initialPurpose = params.purpose === "rent" ? "rent" : "sale"

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[12px] text-muted">
          <Link className="hover:text-primary" href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-foreground">Map search</span>
        </nav>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.18em] text-golddeep">
              <MapIcon className="h-4 w-4" /> Explore by location
            </p>
            <h1 className="mt-1.5 font-display text-[32px] font-extrabold leading-tight sm:text-[38px]">
              Property map search
            </h1>
            <p className="mt-2 text-[13.5px] leading-6 text-muted">
              Every pin is a verified listing. Choose buy or rent, filter by property type and select a pin to preview the home,
              then open its full page for photos, tours and the agent.
            </p>
          </div>
          <Link
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-white px-4 text-[13px] font-semibold transition hover:border-primary/40"
            href="/search"
          >
            <SlidersHorizontal className="h-4 w-4" /> Advanced filters
          </Link>
        </div>

        <div className="mt-6">
          <MapSearch initialPurpose={initialPurpose} listings={await listPublishedListings()} />
        </div>

        <section className="mt-8 grid gap-4 rounded-2xl border border-line bg-white p-5 shadow-card sm:grid-cols-3">
          {[
            { title: "Verified pins only", body: "Listings with confirmed KYC owners and Carta-checked titles appear on the map." },
            { title: "Price labels", body: "Sale prices show in millions, rent in thousands per month, so clusters are easy to compare." },
            { title: "Open in one click", body: "Pick a pin or a card to open the full property detail with 3D tour and contact options." },
          ].map((item) => (
            <div key={item.title}>
              <p className="font-display text-[14px] font-bold">{item.title}</p>
              <p className="mt-1 text-[12.5px] leading-5 text-muted">{item.body}</p>
            </div>
          ))}
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
