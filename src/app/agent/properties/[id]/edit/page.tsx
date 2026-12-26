import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { ListingEditClient } from "@/components/dashboard/listing-edit-client"
import { getSessionUser } from "@/lib/auth"
import { getPropertyByKey, listAgentAssignments } from "@/lib/data-store"

export const metadata: Metadata = {
  title: "Edit Listing | EthioEstate Agent Workspace",
  description: "Update a listing you manage and submit the changes for moderation.",
}

export default async function AgentPropertyEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const user = await getSessionUser()
  if (!user) redirect(`/login?next=/agent/properties/${id}/edit`)

  const property = await getPropertyByKey(id)
  if (!property) notFound()

  let canEdit = user.role === "admin" || property.ownerId === user.id || property.agent.id === user.id
  if (!canEdit) {
    const assignments = await listAgentAssignments({ agentUserId: user.id, status: "active" })
    canEdit = assignments.some((item) => item.propertyId === property.id || item.propertyId === property.slug)
  }
  if (!canEdit) notFound()

  return (
    <PortalShell portal="agent">
      <PageHeader
        description={`Update the listing details for ${property.title}. Editing a published listing returns it to moderation.`}
        portal="agent"
        title="Edit Listing"
        trail={[{ label: property.title, href: `/agent/properties/${property.id}` }, { label: "Edit" }]}
      />
      <ListingEditClient initial={property} returnTo={`/agent/properties/${property.id}`} />
    </PortalShell>
  )
}
