import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { ListingEditClient } from "@/components/dashboard/listing-edit-client"
import { getSessionUser } from "@/lib/auth"
import { getPropertyByKey, listAgentAssignments } from "@/lib/data-store"

export const metadata: Metadata = {
  title: "Edit Listing | EthioEstate Owner Portal",
  description: "Update the details of a property listing and submit the changes for review.",
}

export default async function OwnerPropertyEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const user = await getSessionUser()
  if (!user) redirect(`/login?next=/owner/properties/${id}/edit`)

  const property = await getPropertyByKey(id)
  if (!property) notFound()

  let canEdit = user.role === "admin" || property.ownerId === user.id || property.agent.id === user.id
  if (!canEdit && (user.role === "agent" || user.role === "owner")) {
    const assignments = await listAgentAssignments({ agentUserId: user.id, status: "active" })
    canEdit = assignments.some((item) => item.propertyId === property.id || item.propertyId === property.slug)
  }
  if (!canEdit) notFound()

  return (
    <PortalShell portal="owner">
      <PageHeader
        description={`Update the listing details for ${property.title}. Editing a published listing returns it to moderation.`}
        portal="owner"
        title="Edit Listing"
        trail={[{ label: property.title, href: `/owner/properties/${property.id}` }, { label: "Edit" }]}
      />
      <ListingEditClient initial={property} returnTo={`/owner/properties/${property.id}`} />
    </PortalShell>
  )
}
