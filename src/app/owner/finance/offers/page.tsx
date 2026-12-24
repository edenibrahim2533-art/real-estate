import type { Metadata } from "next"
import Link from "next/link"
import { CalendarDays, Handshake, KeyRound, MessageSquare } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader, RouteTabs } from "@/components/ee/page-header"
import { Panel, Pill } from "@/components/ee/ui"
import { IMG, etb } from "@/lib/ee-data"
import { ownerOffer } from "@/lib/owner-data"

export const metadata: Metadata = {
  title: "Offers & Negotiation | EthioEstate Owner Portal",
  description: "Review buyer offers, counter-offers and the negotiation history for your listings.",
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

const history = [
  { time: "Dec 23, 09:40 AM", party: "Daniel Bekele (Buyer)", action: "Submitted offer", amount: etb(17_800_000) },
  { time: "Dec 23, 04:15 PM", party: "You", action: "Counter-offer sent", amount: etb(18_200_000) },
  { time: "Dec 24, 08:05 AM", party: "Daniel Bekele (Buyer)", action: "Viewed counter-offer", amount: "—" },
]

export default function OwnerOffersPage() {
  return (
    <PortalShell portal="owner">
      <PageHeader
        description="Negotiate with verified buyers. Offers stay open until the expiry date, and every step is logged for both parties."
        portal="owner"
        title="Offers & Negotiation"
      />
      <RouteTabs tabs={financeTabs} />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <Panel
          action={<Pill tone="gold">In Negotiation</Pill>}
          icon={<KeyRound className="h-4 w-4 text-primary" />}
          title="Active Offer"
        >
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt={ownerOffer.property} className="h-16 w-24 rounded-xl object-cover" src={IMG.interior} />
            <div>
              <p className="text-[13.5px] font-bold">{ownerOffer.property}</p>
              <p className="text-[11.5px] text-muted">{ownerOffer.location}</p>
              <p className="text-[11.5px] text-muted">Buyer: {ownerOffer.buyer}</p>
            </div>
          </div>
          <dl className="mt-4 space-y-2.5 text-[13px]">
            <div className="flex justify-between border-b border-line pb-2">
              <dt className="text-muted">Buyer offer</dt>
              <dd className="font-bold">{etb(ownerOffer.buyerOffer)}</dd>
            </div>
            <div className="flex justify-between border-b border-line pb-2">
              <dt className="text-muted">Your counter offer</dt>
              <dd className="font-bold">{etb(ownerOffer.counterOffer)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Offer valid until</dt>
              <dd className="inline-flex items-center gap-1.5 font-semibold">
                <CalendarDays className="h-4 w-4 text-muted" /> {ownerOffer.validUntil}
              </dd>
            </div>
          </dl>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <button className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream" type="button">
              Accept counter {etb(ownerOffer.counterOffer)}
            </button>
            <Link className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-line px-4 text-[12.5px] font-semibold" href="/owner/messages">
              <MessageSquare className="h-4 w-4" /> Continue negotiation
            </Link>
            <button className="inline-flex h-10 items-center justify-center rounded-xl border border-danger/30 px-4 text-[12.5px] font-semibold text-danger" type="button">
              Decline
            </button>
          </div>
        </Panel>

        <Panel icon={<Handshake className="h-4 w-4 text-primary" />} title="Negotiation History">
          <ol className="space-y-3">
            {history.map((item) => (
              <li className="flex flex-wrap items-start gap-3 rounded-xl border border-line px-3 py-2.5 text-[12.5px]" key={item.time}>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{item.action}</span>
                  <span className="block text-[11.5px] text-muted">{item.party} · {item.time}</span>
                </span>
                <span className="font-bold">{item.amount}</span>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-[11.5px] leading-5 text-muted">
            Once accepted, the buyer pays the reservation deposit into the EthioEstate holding wallet and the listing moves to{" "}
            <Link className="font-semibold text-primary underline" href="/owner/finance/reservations">Reservations</Link>.
          </p>
        </Panel>
      </div>
    </PortalShell>
  )
}
