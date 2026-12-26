import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { AgentNetworkPanel } from "@/components/dashboard/agent-network-panel"
import { getSessionUser } from "@/lib/auth"
import { manageablePropertyKeys } from "@/lib/catalogue"
import { listProperties } from "@/lib/data-store"

export const metadata: Metadata = {
  title: "Agents & Permissions | EthioEstate Owner Portal",
  description: "Assign agents to your listings, review representation requests and manage collaborations.",
}

export default async function OwnerAgentsPage() {
  const user = await getSessionUser()
  if (!user) redirect("/login?next=/owner/agents")
  const keys = await manageablePropertyKeys(user)
  const properties = keys.length ? await listProperties({ ids: keys, status: "all" }) : []

  return (
    <PortalShell portal="owner">
      <PageHeader
        description="Give explicit consent to the agents who represent each listing, review incoming requests and track assignments and collaborations."
        portal="owner"
        title="Agents & Permissions"
      />
      <AgentNetworkPanel properties={properties} token={null} user={user} />
    </PortalShell>
  )
}
