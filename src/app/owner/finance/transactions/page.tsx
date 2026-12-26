import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { WalletPanel } from "@/components/live/finance-panels"

export const metadata: Metadata = {
  title: "Transactions | EthioEstate Owner Portal",
  description: "Every wallet credit, debit and payout on your account.",
}

export default function OwnerTransactionsPage() {
  return (
    <PortalShell portal="owner">
      <PageHeader description="Wallet balance and full transaction history, read live from the wallet API." portal="owner" title="Transactions" />
      <WalletPanel />
    </PortalShell>
  )
}
