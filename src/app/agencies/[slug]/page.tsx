import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { AgencyProfileView } from "@/components/ee/profiles/agency-profile-view"
import { listings } from "@/lib/ee-data"
import { directoryAgencies, findAgency } from "@/lib/directory-data"

export function generateStaticParams() {
  return directoryAgencies.map((agency) => ({ slug: agency.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const agency = findAgency(slug)
  if (!agency) return { title: "Agency | EthioEstate" }
  return {
    title: `${agency.name} | Real estate agency | EthioEstate`,
    description: agency.tagline,
  }
}

export default async function AgencyProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const agency = findAgency(slug)
  if (!agency) notFound()

  const teamListings = new Set(agency.team.map((member) => member.name))
  const agencyListings = listings.filter((listing) => teamListings.has(listing.agent.name)).slice(0, 3)
  const sample = agencyListings.length > 0 ? agencyListings : listings.slice(0, 3)

  return (
    <>
      <SiteHeader />
      <AgencyProfileView agency={agency} sample={sample} />
      <SiteFooter />
    </>
  )
}
