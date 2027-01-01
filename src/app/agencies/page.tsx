import type { Metadata } from "next"
import { AgenciesIndex } from "@/components/ee/agencies-index"
import { listPublicAgents, listPublicAgencies } from "@/lib/directory-store"
import { requireListingAccess } from "@/lib/public-access"

export const metadata: Metadata = {
  title: "Real estate agencies in Ethiopia | EthioEstate",
  description:
    "Agencies with agents listed on EthioEstate. Counts update live from verified agent accounts and published listings.",
}

export default async function AgenciesPage() {
  await requireListingAccess("/agencies")
  const agents = await listPublicAgents()
  const live = await listPublicAgencies()
  const agencies = live.map((agency) => ({
    slug: agency.slug,
    name: agency.name,
    agents: agency.agents.length,
    verified: agency.verified ? 1 : 0,
    listings: agency.listings.length,
  }))
  const independents = agents.filter((agent) => !(agent.agency ?? "").trim() || agent.agency === "Independent agent")
  if (independents.length > 0) {
    agencies.push({
      slug: "independent-agents",
      name: "Independent agents",
      agents: independents.length,
      verified: independents.filter((agent) => agent.verified).length,
      listings: independents.reduce((sum, agent) => sum + agent.listingCount, 0),
    })
  }
  return <AgenciesIndex agencies={agencies} />
}
