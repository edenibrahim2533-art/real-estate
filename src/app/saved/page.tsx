import type { Metadata } from "next"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { SavedView } from "@/components/ee/saved-view"
import { listPublishedListings } from "@/lib/catalogue"
import { requireListingAccess } from "@/lib/public-access"

export const metadata: Metadata = {
  title: "My Favorites | EthioEstate",
  description: "Your shortlisted homes, saved searches and price alerts on EthioEstate.",
}

export default async function SavedPage() {
  await requireListingAccess("/saved")
  const listings = await listPublishedListings()
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8">
        <SavedView listings={listings} />
      </main>
      <SiteFooter />
    </>
  )
}
