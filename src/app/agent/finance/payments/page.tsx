import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { WalletPanel } from "@/components/live/finance-panels"

export const metadata: Metadata = {
  title: "Wallet & Payments | EthioEstate Agent Workspace",
  description: "Commission wallet, payout requests and full transaction history.",
}

export default function AgentPaymentsPage() {
  return (
    <PortalShell portal="agent">
      <PageHeader description="Commissions land in your wallet when deals settle. Request a payout to your Telebirr or CBE Birr number." portal="agent" title="Wallet & Payments" />
      <WalletPanel />
    </PortalShell>
  )
}
