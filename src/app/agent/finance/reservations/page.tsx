import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { ReservationsPanel } from "@/components/live/finance-panels"

export const metadata: Metadata = {
  title: "Reservations | EthioEstate Agent Workspace",
  description: "Track reservation holds, expiry windows and conversions.",
}

export default function AgentReservationsPage() {
  return (
    <PortalShell portal="agent">
      <PageHeader description="Unit and property reservations you hold, with expiry timers and conversion to sale." portal="agent" title="Reservations" />
      <ReservationsPanel />
    </PortalShell>
  )
}
