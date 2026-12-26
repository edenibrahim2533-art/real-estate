import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { ReservationsPanel } from "@/components/live/finance-panels"

export const metadata: Metadata = {
  title: "Reservations & Wallet | EthioEstate Owner Portal",
  description: "Track reservations and holds placed on your listings and units.",
}

export default function OwnerReservationsPage() {
  return (
    <PortalShell portal="owner">
      <PageHeader
        description="Reservations, hold windows and deposit status on your listings and off-plan units."
        portal="owner"
        title="Reservations & Wallet"
      />
      <ReservationsPanel />
    </PortalShell>
  )
}
