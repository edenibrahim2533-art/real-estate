import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { WalletPanel } from "@/components/live/finance-panels"

export const metadata: Metadata = {
  title: "Transactions | EthioEstate Customer Portal",
  description: "Your wallet balance, deposits and refunds.",
}

export default function CustomerTransactionsPage() {
  return (
    <PortalShell portal="customer">
      <PageHeader
        description="Wallet balance and transaction history — deposits, refunds and payouts, read live from the wallet API."
        portal="customer"
        title="Transactions"
      />
      <WalletPanel />
    </PortalShell>
  )
}
