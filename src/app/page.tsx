import { HomeLanding } from "@/components/ee/home-landing"
import { listPublishedListings } from "@/lib/catalogue"

export default async function HomePage() {
  const listings = await listPublishedListings()
  return <HomeLanding listings={listings} />
}
