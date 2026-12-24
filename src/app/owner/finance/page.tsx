import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  CalendarDays,
  CreditCard,
  FileText,
  KeyRound,
  Landmark,
  RefreshCw,
  Wallet,
} from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Card, IconBox, Metric, Panel, Pill } from "@/components/ee/ui"
import { IMG, etb } from "@/lib/ee-data"
import { ownerLeases, ownerOffer, ownerPayouts, ownerTransactions } from "@/lib/owner-data"

export const metadata: Metadata = {
  title: "Finance Overview | EthioEstate Owner Portal",
  description: "A finance home for offers, reservations, payments, payouts, leases and transactions.",
}

const modules = [
  { label: "Offers & Negotiation", desc: "Review buyer offers and counter-offers.", href: "/owner/finance/offers", icon: KeyRound, meta: "1 active offer" },
  { label: "Reservations & Wallet", desc: "Track holding deposits and wallet balance.", href: "/owner/finance/reservations", icon: Wallet, meta: `${etb(250_000)} held` },
  { label: "Payments", desc: "Pay reservation and milestone invoices.", href: "/owner/finance/payments", icon: CreditCard, meta: "Telebirr · CBE Birr · Chapa" },
  { label: "Payouts", desc: "Milestone releases and settled payouts.", href: "/owner/finance/payouts", icon: Landmark, meta: `${ownerPayouts.length} payout records` },
  { label: "Leases & Rentals", desc: "Lease terms, rent schedule and renewals.", href: "/owner/finance/leases", icon: RefreshCw, meta: `${ownerLeases.length} active leases` },
  { label: "Transactions", desc: "Every debit, credit and payout in one ledger.", href: "/owner/finance/transactions", icon: FileText, meta: `${ownerTransactions.length} recent entries` },
]

export default function OwnerFinancePage() {
  return (
    <PortalShell portal="owner">
      <PageHeader
        description="Your money modules now have their own pages. Pick a workflow below — offers, reservations, payments, payouts, leases or the full transaction ledger."
        portal="owner"
        title="Finance & Rentals"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={<Wallet className="h-5 w-5" />} label="Wallet balance" tone="green" value={etb(250_000)} />
        <Metric icon={<Landmark className="h-5 w-5" />} label="Total receivable" tone="gold" value={etb(18_750_000)} />
        <Metric icon={<CreditCard className="h-5 w-5" />} label="Paid out (2026)" value={etb(12_260_000)} />
        <Metric icon={<CalendarDays className="h-5 w-5" />} label="Active leases" tone="gold" value={ownerLeases.length} />
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {modules.map(({ label, desc, href, icon: Icon, meta }) => (
          <Link
            className="group flex gap-3 rounded-2xl border border-line bg-card p-4 shadow-card transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lift"
            href={href}
            key={href}
          >
            <IconBox>
              <Icon className="h-5 w-5" />
            </IconBox>
            <div className="min-w-0 flex-1">
              <p className="font-display text-[15px] font-bold">{label}</p>
              <p className="mt-0.5 text-[12px] leading-5 text-muted">{desc}</p>
              <p className="mt-2 inline-flex items-center gap-1 text-[11.5px] font-semibold text-primary">
                {meta} <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
              </p>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Panel
          action={<Link className="text-[12px] font-semibold text-primary" href="/owner/finance/transactions">Full ledger →</Link>}
          bodyClassName="p-0"
          icon={<FileText className="h-4 w-4 text-primary" />}
          title="Recent Transactions"
        >
          <ul className="divide-y divide-line text-[12.5px]">
            {ownerTransactions.slice(0, 3).map((row) => (
              <li className="flex items-center gap-3 px-4 py-3" key={`${row.date}-${row.desc}`}>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{row.desc}</span>
                  <span className="block text-[11px] text-muted">{row.date} · {row.method}</span>
                </span>
                <span className="whitespace-nowrap font-bold">{etb(row.amount)}</span>
                <Pill tone="green">{row.status}</Pill>
              </li>
            ))}
          </ul>
        </Panel>

        <Card className="flex flex-wrap items-center gap-4 p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt="Sunrise Residence" className="h-16 w-24 rounded-xl object-cover" src={IMG.apartment} />
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-bold">Sunrise Residence</p>
            <p className="text-[11.5px] text-muted">Sale · Apartment · Bole, Addis Ababa</p>
            <p className="text-[12.5px] font-bold text-primary">{etb(18_500_000)}</p>
            <p className="mt-1 text-[11.5px] text-muted">
              Offer {etb(ownerOffer.buyerOffer)} · counter {etb(ownerOffer.counterOffer)} · valid until {ownerOffer.validUntil}
            </p>
          </div>
          <Link
            className="inline-flex h-10 items-center rounded-xl border border-line px-4 text-[12px] font-semibold hover:border-primary/40"
            href="/properties/3-bedroom-apartment-bole"
          >
            View property
          </Link>
        </Card>
      </div>
    </PortalShell>
  )
}
