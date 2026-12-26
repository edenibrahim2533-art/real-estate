import type { Metadata } from "next"
import { PageHeader } from "@/components/ee/page-header"
import { PortalShell } from "@/components/ee/portal-shell"
import { CotourPanel } from "@/components/live/cotour-panel"

export const metadata: Metadata = {
  title: "Live Co-Touring | EthioEstate Agency Workspace",
  description: "Host live property tours with clients, walk through rooms in real time and answer questions on a masked video call.",
}

export default function AgencyCotourPage() {
  return (
    <PortalShell portal="agency">
      <PageHeader
        description="Show properties to clients in real time from your phone. Start a masked video or voice call from any client conversation and walk the property room by room while they watch live."
        portal="agency"
        title="Live Video Co-Touring"
      />
      <CotourPanel audience="agency" />
    </PortalShell>
  )
}
