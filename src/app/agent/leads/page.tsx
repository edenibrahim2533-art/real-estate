import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { LeadsPanel } from "@/components/dashboard/leads-panel"
import { getSessionUser } from "@/lib/auth"
import { manageablePropertyKeys } from "@/lib/catalogue"
import { listProperties } from "@/lib/data-store"

export const metadata: Metadata = {
  title: "Leads | EthioEstate Agent Workspace",
  description: "Track buyers and sellers through your pipeline from first contact to closing.",
}

export default async function AgentLeadsPage() {
  const user = await getSessionUser()
  if (!user) redirect("/login?next=/agent/leads")
  const keys = await manageablePropertyKeys(user)
  const properties = keys.length ? await listProperties({ ids: keys, status: "all" }) : []

  return (
    <PortalShell portal="agent">
      <PageHeader
        description="Owner-attributed leads carry a 24-hour contact SLA: leads left untouched return to the owner's queue automatically."
        portal="agent"
        title="Leads Pipeline"
      />
      <LeadsPanel properties={properties} token={null} user={user} />
    </PortalShell>
  )
}
