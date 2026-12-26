import type { Metadata } from "next"
import Link from "next/link"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { CommissionsPanel } from "@/components/live/finance-panels"
import { WalletPanel } from "@/components/live/finance-panels"

export const metadata: Metadata = {
  title: "Finance Hub | EthioEstate Owner Portal",
  description: "Wallet, commissions, offers, reservations and rent income for your portfolio.",
}

const links = [
  { href: "/owner/finance/offers", label: "Offers & negotiation" },
  { href: "/owner/finance/reservations", label: "Reservations & wallet" },
  { href: "/owner/finance/payments", label: "Rent payments" },
  { href: "/owner/finance/payouts", label: "Payouts & commissions" },
  { href: "/owner/finance/leases", label: "Leases & rentals" },
  { href: "/owner/finance/transactions", label: "Transactions" },
]

export default function OwnerFinancePage() {
  return (
    <PortalShell portal="owner">
      <PageHeader
        description="Wallet balance, commission splits and settlement status, read live from the finance API."
        portal="owner"
        title="Finance Hub"
      />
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
