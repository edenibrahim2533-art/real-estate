import type { Metadata } from "next"
import Link from "next/link"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { CommissionsPanel, WalletPanel } from "@/components/live/finance-panels"

export const metadata: Metadata = {
  title: "Finance | EthioEstate Agent Workspace",
  description: "Wallet, commissions and payouts for your deals.",
}

const links = [
  { href: "/agent/finance/commissions", label: "Commissions" },
  { href: "/agent/finance/reservations", label: "Reservations" },
  { href: "/agent/finance/payments", label: "Rent payments" },
  { href: "/agent/finance/leases", label: "Leases" },
  { href: "/agent/finance/referrals", label: "Referrals" },
]

export default function AgentFinancePage() {
  return (
    <PortalShell portal="agent">
      <PageHeader description="Wallet balance, commission splits and settlements, read live from the finance API." portal="agent" title="Finance" />
      <div className="mb-4 flex flex-wrap gap-2">
        {links.map((link) => (
          <Link
            className="inline-flex items-center rounded-xl border border-line bg-card px-3.5 py-2 text-[12.5px] font-bold text-foreground transition hover:border-primary/40"
            href={link.href}
            key={link.href}
          >
            {link.label}
          </Link>
        ))}
      </div>
      <div className="space-y-4">
        <WalletPanel />
        <CommissionsPanel />
      </div>
    </PortalShell>
  )
}
