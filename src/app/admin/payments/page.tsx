import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { PaymentProvidersPanel } from "@/components/live/finance-panels"

export const metadata: Metadata = { title: "Payments | EthioEstate Admin", description: "Payment gateway adapters, credentials status and payment intents." }

export default function AdminPaymentsPage() {
  return (
    <PortalShell portal="admin">
      <PageHeader description="Telebirr, CBE Birr, Chapa and SantimPay adapters with signed webhooks and idempotent intents." portal="admin" title="Payments" />
      <PaymentProvidersPanel />
    </PortalShell>
  )
}
