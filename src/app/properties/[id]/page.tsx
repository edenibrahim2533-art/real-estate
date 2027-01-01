import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { AgentPanel } from "@/components/ee/property/agent-panel"
import { FloorPlan } from "@/components/ee/property/floor-plan"
import { PropertyLocationCard } from "@/components/ee/property/location-card"
import { PropertyShell } from "@/components/ee/property/property-shell"
import { PropertyViewer } from "@/components/ee/property/property-viewer"
import {
  PropertyAbout,
  PropertyFacts,
  PropertyHeading,
  PropertyVerification,
  SimilarProperties,
} from "@/components/ee/property/property-info"
import { etb } from "@/lib/ee-data"
import { getPublishedPropertyRecord, similarPublishedListings } from "@/lib/catalogue"
import { getSessionUser } from "@/lib/auth"
import { requireListingAccess } from "@/lib/public-access"

type Params = Promise<{ id: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params
  // Login-first: property titles, prices and photos stay out of public metadata.
  if (!(await getSessionUser())) return { title: "Property details | EthioEstate", robots: { index: false, follow: false } }
  const record = await getPublishedPropertyRecord(id)
  if (!record) return { title: "Property not found | EthioEstate" }
  const { listing, detail } = record
  return {
    title: `${listing.title} — ${etb(listing.price)} | EthioEstate`,
    description: `${listing.title} in ${listing.location}. ${listing.beds} bedrooms, ${listing.baths} bathrooms, ${listing.area} m². ${
      detail.cartaVerified ? "Carta checked by moderator" : "Carta check pending"
    } on EthioEstate.`,
    openGraph: {
      title: listing.title,
      description: detail.description.slice(0, 160),
      images: detail.photos[0]?.src ? [{ url: detail.photos[0].src }] : undefined,
    },
  }
}

export default async function PropertyDetailPage({ params }: { params: Params }) {
  const { id } = await params
  await requireListingAccess(`/properties/${id}`)
  const record = await getPublishedPropertyRecord(id)
  if (!record) notFound()
  const { listing, detail, shareUrl, address } = record
  const similar = await similarPublishedListings(listing, 3)
  const mapLabel = listing.location.split(",").slice(0, 2).join(",").trim()

  return (
    <PropertyShell>
      <div className="mx-auto w-full max-w-[1400px] px-4 pb-28 pt-4 sm:px-5 sm:pt-5 lg:px-7 lg:pb-10">
        <PropertyHeading detail={detail} listing={listing} />

        <div className="mt-4 grid gap-5 xl:grid-cols-[minmax(0,1fr)_384px] xl:items-start">
          <div className="min-w-0 space-y-4">
            <PropertyViewer
              key={listing.slug}
              label={mapLabel}
              lat={listing.lat}
              lng={listing.lng}
              model={detail.model}
              nearby={detail.nearby}
              panoramas={detail.panoramas}
              photos={detail.photos}
              privacy={detail.locationPrivacy}
              title={listing.title}
              video={detail.video}
            />
            <PropertyFacts address={address} detail={detail} listing={listing} />
            <PropertyAbout detail={detail} />
            {detail.model && (
              <FloorPlan
                has360={detail.panoramas.length > 0}
                model={detail.model}
                totalAreaLabel={`${listing.area} m²`}
              />
            )}
            <PropertyVerification detail={detail} listing={listing} />
          </div>

          <aside className="min-w-0 space-y-4">
            <PropertyLocationCard
              address={address}
              key={`location-${listing.slug}`}
              label={mapLabel}
              lat={listing.lat}
              lng={listing.lng}
              privacy={detail.locationPrivacy}
            />
            <AgentPanel
              agents={detail.agents}
              key={`agent-${listing.slug}`}
              price={listing.price}
              propertyId={listing.slug}
              propertyTitle={listing.title}
              purpose={listing.purpose}
              sharePath={shareUrl}
            />
          </aside>
        </div>

        <SimilarProperties listings={similar} />
      </div>
    </PropertyShell>
  )
}
