import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { ReservationsPanel } from "@/components/live/finance-panels"

export const metadata: Metadata = { title: "Reservations | EthioEstate Customer Portal", description: "Track your reservation holds, expiry and conversions." }

export default function CustomerReservationsPage() {
  return (
    <PortalShell portal="customer">
      <PageHeader description="Your unit and property reservations with expiry timers. Convert to a sale or cancel a hold." portal="customer" title="Reservations" />
      <ReservationsPanel />
    </PortalShell>
  )
}
