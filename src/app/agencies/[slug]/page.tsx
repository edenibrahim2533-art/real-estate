import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { AgencyProfileView } from "@/components/ee/profiles/agency-profile-view"
import { getPublicAgency } from "@/lib/directory-store"
import { listingFromProperty } from "@/lib/property-details"
import { getSessionUser } from "@/lib/auth"
import { requireListingAccess } from "@/lib/public-access"

export const dynamic = "force-dynamic"

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  if (!(await getSessionUser())) return { title: "Agency | EthioEstate" }
  const agency = await getPublicAgency(slug)
  if (!agency) return { title: "Agency | EthioEstate" }
  return {
    title: `${agency.name} | Real estate agency | EthioEstate`,
    description: `${agency.name} on EthioEstate. ${agency.agents.length} verified agents and ${agency.listings.length} published listings.`,
  }
}

export default async function AgencyProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  await requireListingAccess(`/agencies/${slug}`)
  const agency = await getPublicAgency(slug)
  if (!agency) notFound()
  const listings = agency.listings.map(listingFromProperty)
  return (
    <>
      <SiteHeader />
      <AgencyProfileView agency={agency} listings={listings} />
      <SiteFooter />
    </>
  )
}
