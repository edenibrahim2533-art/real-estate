import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { LeadsPanel } from "@/components/dashboard/leads-panel"
import { getSessionUser } from "@/lib/auth"
import { manageablePropertyKeys } from "@/lib/catalogue"
import { listProperties } from "@/lib/data-store"

export const metadata: Metadata = {
  title: "Leads | EthioEstate Agency Workspace",
  description: "Track agency leads through the pipeline from first contact to closing.",
}

export default async function AgencyLeadsPage() {
  const user = await getSessionUser()
  if (!user) redirect("/login?next=/agency/leads")
  const keys = await manageablePropertyKeys(user)
  const properties = keys.length ? await listProperties({ ids: keys, status: "all" }) : []

  return (
    <PortalShell portal="agency">
      <PageHeader description="Agency lead pipeline with stages, deal values and conversion tracking." portal="agency" title="Leads" />
      <LeadsPanel properties={properties} token={null} user={user} />
    </PortalShell>
  )
}
