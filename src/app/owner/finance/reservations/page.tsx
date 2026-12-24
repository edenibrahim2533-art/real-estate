import type { Metadata } from "next"
import Link from "next/link"
import { Building2, ShieldCheck, Wallet } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader, RouteTabs } from "@/components/ee/page-header"
import { Card, Metric, Panel, Pill } from "@/components/ee/ui"
import { etb } from "@/lib/ee-data"

export const metadata: Metadata = {
  title: "Reservations & Wallet | EthioEstate Owner Portal",
  description: "Track reservation deposits held in your wallet and confirm reservations.",
}

const financeTabs = [
  { label: "Overview", href: "/owner/finance" },
  { label: "Offers & Negotiation", href: "/owner/finance/offers" },
  { label: "Reservations & Wallet", href: "/owner/finance/reservations" },
  { label: "Payments", href: "/owner/finance/payments" },
  { label: "Payouts", href: "/owner/finance/payouts" },
  { label: "Leases & Rentals", href: "/owner/finance/leases" },
  { label: "Transactions", href: "/owner/finance/transactions" },
]

const reservations = [
  { ref: "RS-1088", property: "Sunrise Residence – Unit A-304", buyer: "Daniel Bekele", deposit: 250_000, status: "Held in wallet", date: "Dec 22, 2026" },
  { ref: "RS-1086", property: "Bole Vista – Unit B-201", buyer: "Yonas B.", deposit: 300_000, status: "Confirmed", date: "Dec 18, 2026" },
  { ref: "RS-1081", property: "Old Airport Garden Apartment", buyer: "Helina D.", deposit: 100_000, status: "Released to owner", date: "Dec 10, 2026" },
]

export default function OwnerReservationsPage() {
  return (
    <PortalShell portal="owner">
      <PageHeader
        description="Reservation deposits are held securely by EthioEstate until both parties confirm the agreement, then released by milestone."
        portal="owner"
        title="Reservations & Wallet"
      />
      <RouteTabs tabs={financeTabs} />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <div className="space-y-5">
          <Card className="bg-gradient-to-br from-deep to-forest p-5 text-cream">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="flex items-center gap-2 text-[12.5px] font-semibold text-cream/75">
                  <Wallet className="h-4 w-4 text-gold" /> Reservation Wallet
                </p>
                <p className="mt-3 text-[11.5px] uppercase tracking-wide text-cream/60">Wallet Balance</p>
                <p className="font-display text-[30px] font-extrabold leading-tight">{etb(250_000)}</p>
                <p className="text-[12px] text-cream/70">≈ USD 1,737.00</p>
              </div>
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-cream/10 text-gold">
                <Wallet className="h-7 w-7" />
              </span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button className="inline-flex h-10 items-center justify-center rounded-xl bg-cream text-[12.5px] font-bold text-deep" type="button">
                + Add funds
              </button>
              <button className="inline-flex h-10 items-center justify-center rounded-xl border border-cream/30 text-[12.5px] font-bold text-cream" type="button">
                Withdrawal
              </button>
            </div>
          </Card>
          <Card className="flex items-center gap-3 p-4">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brandsoft text-primary">
              <Building2 className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[11.5px] text-muted">Active reserved property</p>
              <p className="truncate text-[13px] font-bold">Sunrise Residence – Unit A-304</p>
            </div>
            <Pill tone="gold">Reserved</Pill>
          </Card>
          <p className="flex items-start gap-2 text-[11.5px] leading-5 text-muted">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            Funds are only released when the reservation is confirmed by both buyer and owner, or by an admin dispute decision.
          </p>
        </div>

        <div className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-3">
            <Metric label="Held deposits" value={etb(250_000)} tone="gold" />
            <Metric label="Confirmed" tone="green" value={etb(300_000)} />
            <Metric label="Released" value={etb(100_000)} />
          </div>
          <Panel bodyClassName="p-0" title="Reservation History">
            <ul className="divide-y divide-line text-[12.5px]">
              {reservations.map((row) => (
                <li className="flex flex-wrap items-center gap-3 p-4" key={row.ref}>
                  <span className="min-w-[180px] flex-1">
                    <span className="block font-bold">{row.ref} · {row.property}</span>
                    <span className="block text-[11.5px] text-muted">Buyer: {row.buyer} · {row.date}</span>
                  </span>
                  <span className="font-bold">{etb(row.deposit)}</span>
                  <Pill tone={row.status === "Confirmed" ? "green" : row.status === "Held in wallet" ? "gold" : "grey"}>{row.status}</Pill>
                </li>
              ))}
            </ul>
          </Panel>
          <Link
            className="inline-flex h-10 items-center rounded-xl border border-line bg-card px-4 text-[12.5px] font-semibold hover:border-primary/40"
            href="/owner/finance/payments"
          >
            Go to Payments →
          </Link>
        </div>
      </div>
    </PortalShell>
  )
}
