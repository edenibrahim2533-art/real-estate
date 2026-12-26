import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { SavedView } from "@/components/ee/saved-view"
import { listPublishedListings } from "@/lib/catalogue"

export const metadata: Metadata = {
  title: "My Favorites | EthioEstate Customer Portal",
  description: "Shortlisted homes saved to your account, synced across devices.",
}

export default async function CustomerFavoritesPage() {
  const listings = await listPublishedListings()
  return (
    <PortalShell portal="customer">
      <PageHeader
        description="Homes you have saved. Favorites are stored on your account and merged from guest devices when you sign in."
        portal="customer"
        title="My Favorites"
      />
      <SavedView listings={listings} />
    </PortalShell>
  )
}
