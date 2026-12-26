import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { AppointmentsPanel } from "@/components/live/portal-panels"

export const metadata: Metadata = {
  title: "Viewings | EthioEstate Customer Portal",
  description: "Track your in-person and virtual viewings and cancel when plans change.",
}

export default function CustomerViewingsPage() {
  return (
    <PortalShell portal="customer">
      <PageHeader
        description="Viewings you have requested, confirmed by the listing side. You can cancel any pending or confirmed viewing."
        portal="customer"
        title="Viewings & Appointments"
      />
      <AppointmentsPanel mode="customer" />
    </PortalShell>
  )
}
