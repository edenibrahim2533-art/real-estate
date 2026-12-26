import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { AgentNetworkPanel } from "@/components/dashboard/agent-network-panel"
import { getSessionUser } from "@/lib/auth"
import { manageablePropertyKeys } from "@/lib/catalogue"
import { listProperties } from "@/lib/data-store"

export const metadata: Metadata = {
  title: "Agents & Network | EthioEstate Agency Workspace",
  description: "Manage agent assignments, representation requests and co-agent collaborations.",
}

export default async function AgencyAgentsPage() {
  const user = await getSessionUser()
  if (!user) redirect("/login?next=/agency/agents")
  const keys = await manageablePropertyKeys(user)
  const properties = keys.length ? await listProperties({ ids: keys, status: "all" }) : []

  return (
    <PortalShell portal="agency">
      <PageHeader
        description="Assign agents to listings, approve representation requests and track co-agent collaborations."
        portal="agency"
        title="Agents & Network"
      />
      <AgentNetworkPanel properties={properties} token={null} user={user} />
    </PortalShell>
  )
}
