import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { AppointmentsPanel } from "@/components/live/portal-panels"

export const metadata: Metadata = {
  title: "Appointments | EthioEstate Administration",
  description: "All viewing requests across the platform.",
}

export default function AdminAppointmentsPage() {
  return (
    <PortalShell portal="admin">
      <PageHeader description="Every in-person and virtual viewing booked on the platform." portal="admin" title="Appointments" />
      <AppointmentsPanel mode="admin" />
    </PortalShell>
  )
}
