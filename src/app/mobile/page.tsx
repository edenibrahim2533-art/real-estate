import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, Search } from "lucide-react"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { ListingCard } from "@/components/ee/listing-card"
import { listPublishedListings } from "@/lib/catalogue"

export const metadata: Metadata = {
  title: "EthioEstate mobile app",
  description: "Open the EthioEstate marketplace and customer portal on Android, iOS or the web.",
}

export default async function CustomerMobilePage() {
  const listings = (await listPublishedListings()).slice(0, 4)
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8">
        <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-golddeep">Mobile app · iOS &amp; Android</p>
        <h1 className="mt-2 font-display text-[28px] font-extrabold leading-tight sm:text-[34px]">EthioEstate on mobile</h1>
        <p className="mt-2 max-w-2xl text-[13.5px] leading-6 text-muted">
          The mobile apps load the same marketplace and the same database as the website. Browse live listings below or
          open your portal.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream" href="/customer">
            Open customer portal <ArrowRight className="h-4 w-4" />
          </Link>
          <Link className="inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-card px-4 text-[12.5px] font-semibold" href="/mobile/tenant">
            Tenant portal <ArrowRight className="h-4 w-4" />
          </Link>
          <Link className="inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-card px-4 text-[12.5px] font-semibold" href="/search">
            <Search className="h-4 w-4" /> Search properties
          </Link>
        </div>

        <h2 className="mt-8 font-display text-[20px] font-extrabold">Published listings</h2>
        {listings.length === 0 ? (
          <p className="mt-3 rounded-2xl border border-dashed border-line bg-card p-8 text-center text-[13px] text-muted">
            No published listings yet.
          </p>
        ) : (
          <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {listings.map((listing) => (
              <li key={listing.slug}>
                <ListingCard listing={listing} />
              </li>
            ))}
          </ul>
        )}
      </main>
      <SiteFooter />
    </>
  )
}
