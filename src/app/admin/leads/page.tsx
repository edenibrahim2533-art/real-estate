import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { LeadsPanel } from "@/components/dashboard/leads-panel"
import { getSessionUser } from "@/lib/auth"
import { listProperties } from "@/lib/data-store"

export const metadata: Metadata = {
  title: "Leads | EthioEstate Administration",
  description: "All leads on the platform with stage, value, attribution and routing.",
}

export default async function AdminLeadsPage() {
  const user = await getSessionUser()
  if (!user) redirect("/login?next=/admin/leads")
  const properties = await listProperties({ status: "all" })

  return (
    <PortalShell portal="admin">
      <PageHeader
        description="Every lead on the platform. Admins can route a lead to an owner or attribute it to an agent."
        portal="admin"
        title="Leads"
      />
      <LeadsPanel properties={properties} token={null} user={user} />
    </PortalShell>
  )
}
