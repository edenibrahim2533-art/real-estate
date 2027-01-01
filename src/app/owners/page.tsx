import type { Metadata } from "next"
import { OwnersIndex, type OwnerCard } from "@/components/ee/owners-index"
import { listUsers } from "@/lib/data-store"
import { listPublishedListings } from "@/lib/catalogue"
import { requireListingAccess } from "@/lib/public-access"

export const metadata: Metadata = {
  title: "Property owners in Ethiopia | EthioEstate",
  description:
    "Property owners with accounts on EthioEstate. Verification shows the actual KYC review status on record.",
}

export default async function OwnersPage() {
  await requireListingAccess("/owners")
  const [users, listings] = await Promise.all([listUsers(), listPublishedListings()])
  const owners = users.filter((user) => user.role === "owner" || user.role === "developer")
  const verified = owners.filter((owner) => owner.kycStatus === "verified").length
  const companies = owners.filter((owner) => owner.accountType === "company").length
  const listingCountByOwner = new Map<string, number>()
  for (const listing of listings) {
    const ownerId = (listing as { ownerId?: string }).ownerId
    if (ownerId) listingCountByOwner.set(ownerId, (listingCountByOwner.get(ownerId) ?? 0) + 1)
  }
  const cards: OwnerCard[] = owners.map((owner) => ({
    id: owner.id,
    name: owner.name,
    kycStatus: owner.kycStatus,
    accountType: owner.accountType,
    companyName: owner.companyName,
    role: owner.role,
    agency: owner.agency,
    listings: listingCountByOwner.get(owner.id) ?? 0,
  }))

  return <OwnersIndex owners={cards} verified={verified} companies={companies} listingsCount={listings.length} />
}
