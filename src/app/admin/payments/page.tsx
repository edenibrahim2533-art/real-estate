import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { PaymentGatewayPanel } from "@/components/live/payment-gateway-panel"

export const metadata: Metadata = { title: "Payments | EthioEstate Admin", description: "Payment gateway credentials, adapters status and payment intents." }
export default function AdminPaymentsPage() {
  return (
    <PortalShell portal="admin">
      <PageHeader description="Connect Telebirr, CBE Birr, Chapa and SantimPay, store credentials in the encrypted vault and review payment intents." portal="admin" title="Payments" />
      <PaymentGatewayPanel />
    </PortalShell>
  )
}
