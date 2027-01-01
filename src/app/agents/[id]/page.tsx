import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { AgentProfileView } from "@/components/ee/profiles/agent-profile-view"
import { getPublicAgent } from "@/lib/directory-store"
import { getSessionUser } from "@/lib/auth"
import { requireListingAccess } from "@/lib/public-access"

export const dynamic = "force-dynamic"

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  if (!(await getSessionUser())) return { title: "Agent | EthioEstate" }
  const agent = await getPublicAgent(id)
  if (!agent) return { title: "Agent | EthioEstate" }
  return {
    title: `${agent.name} | Verified real estate agent | EthioEstate`,
    description: `${agent.name} at ${agent.agency} — ${agent.listingCount} active listing${agent.listingCount === 1 ? "" : "s"} on EthioEstate.`,
  }
}

export default async function AgentProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await requireListingAccess(`/agents/${id}`)
  const agent = await getPublicAgent(id)
  if (!agent) notFound()

  return (
    <>
      <SiteHeader />
      <AgentProfileView agent={agent} />
      <SiteFooter />
    </>
  )
}
