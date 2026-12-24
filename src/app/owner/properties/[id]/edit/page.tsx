import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Info } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Card } from "@/components/ee/ui"
import { ListingEditClient } from "@/components/dashboard/listing-edit-client"
import { findOwnerProperty, ownerProperties } from "@/lib/owner-data"
import type { Property } from "@/lib/data-store"

export const metadata: Metadata = {
  title: "Edit Listing | EthioEstate Owner Portal",
  description: "Update the details of a property listing and submit the changes for review.",
}

export function generateStaticParams() {
  return ownerProperties.map((property) => ({ id: property.id }))
}

// The public listing API stores records with its own IDs; each portfolio item edits a record the owner already owns.
const STORE_IDS = ["p-1", "p-2", "p-3", "p-4", "p-5", "p-8", "p-7"]
const TYPE_MAP: Record<string, Property["propertyType"]> = {
  Apartment: "apartment",
  Villa: "villa",
  Condo: "condo",
  House: "house",
  Land: "land",
  Commercial: "commercial",
}

export default async function OwnerPropertyEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const index = ownerProperties.findIndex((property) => property.id.toLowerCase() === decodeURIComponent(id).toLowerCase())
  const property = index >= 0 ? findOwnerProperty(ownerProperties[index].id) : undefined
  if (!property) notFound()

  const initial: Property = {
    id: STORE_IDS[index] ?? property.id,
    title: property.title,
    description: property.description,
    purpose: property.listingType === "Rent" ? "rent" : "sale",
    propertyType: TYPE_MAP[property.category] ?? "apartment",
    status: property.status === "Published" ? "published" : property.status === "Rejected" ? "rejected" : "pending_review",
    priceEtb: property.priceValue,
    priceUsd: undefined,
    location: { city: "Addis Ababa", subcity: property.district, neighborhood: property.district, address: property.location },
    bedrooms: property.beds,
    bathrooms: property.baths,
    areaSqm: property.area,
    yearBuilt: 2021,
    images: [property.image],
    amenities: ["Parking", "24/7 security", "Backup generator"],
    featured: false,
    cartaVerified: property.cartaStatus === "Verified",
    cartaId: "CARTA-AA-10234",
    viewsCount: property.views,
    createdAt: "2026-12-01T09:00:00.000Z",
    updatedAt: "2026-12-21T09:00:00.000Z",
    ownerId: "u-owner",
    agent: {
      id: "u-agent",
      name: property.agent === "—" ? "Unassigned" : property.agent,
      agency: property.agent === "—" ? "EthioEstate" : "Addis Prime Realty",
      phone: "+251 913 456 789",
      email: "agent@demo.com",
    },
  }

  return (
    <PortalShell portal="owner">
      <PageHeader
        description={`Update the listing details for ${property.id}. Changes are saved to your listing through the EthioEstate property API.`}
        portal="owner"
        title="Edit Listing"
        trail={[{ label: property.title, href: `/owner/properties/${property.id}` }, { label: "Edit" }]}
      />

      <Card className="mb-5 flex flex-wrap items-start gap-3 p-4">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brandsoft text-primary">
          <Info className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1 text-[12.5px] leading-6 text-foreground/80">
          Editing a published listing keeps it live while changes are reviewed. Sign in with the owner demo account
          (<span className="font-semibold">owner@demo.com</span>) to save through the API, or{" "}
          <Link className="font-semibold text-primary underline" href={`/owner/properties/${property.id}`}>
            return to listing details
          </Link>
          .
        </div>
      </Card>

      <ListingEditClient initial={initial} returnTo={`/owner/properties/${property.id}`} />
    </PortalShell>
  )
}
