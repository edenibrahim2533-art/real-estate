import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { CommissionsPanel, WalletPanel } from "@/components/live/finance-panels"

export const metadata: Metadata = {
  title: "Payouts & Commissions | EthioEstate Owner Portal",
  description: "Commission splits and wallet payouts for completed deals.",
}

export default function OwnerPayoutsPage() {
  return (
    <PortalShell portal="owner">
      <PageHeader
        description="Commission splits per deal and wallet payouts. Admins settle splits once the buyer's payment has cleared."
        portal="owner"
        title="Payouts"
      />
      <div className="space-y-4">
        <WalletPanel />
        <CommissionsPanel />
      </div>
    </PortalShell>
  )
}
