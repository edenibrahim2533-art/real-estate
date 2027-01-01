import type { Metadata } from "next"
import { MobileTenantView } from "@/components/ee/mobile-views"
import { listPublishedListings } from "@/lib/catalogue"

export const metadata: Metadata = {
  title: "EthioEstate mobile app — tenant screens",
  description: "Lease, rent payments, messages and market intelligence in the tenant portal.",
}

export default async function TenantMobilePage() {
  const listings = await listPublishedListings()
  const withArea = listings.filter((listing) => listing.area > 0 && listing.price > 0)
  const avgPerSqm =
    withArea.length > 0
      ? Math.round(withArea.reduce((sum, listing) => sum + listing.price / listing.area, 0) / withArea.length)
      : 0
  return <MobileTenantView withAreaCount={withArea.length} avgPerSqm={avgPerSqm} />
}
