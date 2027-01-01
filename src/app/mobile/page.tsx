import type { Metadata } from "next"
import { MobileCustomerView } from "@/components/ee/mobile-views"
import { listPublishedListings } from "@/lib/catalogue"

export const metadata: Metadata = {
  title: "EthioEstate mobile app",
  description: "Open the EthioEstate marketplace and customer portal on Android, iOS or the web.",
}

export default async function CustomerMobilePage() {
  const listings = (await listPublishedListings()).slice(0, 4)
  return <MobileCustomerView listings={listings} />
}
