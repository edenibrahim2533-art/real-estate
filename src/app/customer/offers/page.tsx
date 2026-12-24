import type { Metadata } from "next"
import Link from "next/link"
import { Check, Handshake, MessageSquare } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Metric, Panel, Pill } from "@/components/ee/ui"
import { etb } from "@/lib/ee-data"
import { customerOffer } from "@/lib/customer-data"

export const metadata: Metadata = {
  title: "Offers & Negotiation | EthioEstate Customer Portal",
  description: "Track your offers, counter-offers and negotiation progress with sellers.",
}

const history = [
  { time: "Dec 18, 2026 · 11:02 AM", party: "You", action: "Offer submitted", amount: etb(34_000_000) },
  { time: "Dec 19, 2026 · 09:30 AM", party: "Seller", action: "Counter offer", amount: etb(36_500_000) },
  { time: "Dec 20, 2026 · 03:14 PM", party: "You", action: "Viewed counter offer", amount: "—" },
]

export default function CustomerOffersPage() {
  return (
    <PortalShell portal="customer">
      <PageHeader
        description="Submit offers, answer counter-offers and move to a reservation once you agree on price. Everything is time-stamped for both parties."
        portal="customer"
        title="Offers & Negotiation"
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <Metric icon={<Handshake className="h-5 w-5" />} label="Active negotiations" tone="gold" value="2" />
        <Metric label="Offer value in play" tone="gold" value={etb(34_000_000)} />
        <Metric label="Accepted this year" tone="green" value="1" />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <Panel action={<Pill tone="gold">{customerOffer.status}</Pill>} icon={<Handshake className="h-4 w-4 text-primary" />} title="Active Negotiation">
          <div className="flex flex-wrap gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt={customerOffer.title} className="h-32 w-48 rounded-xl object-cover" src={customerOffer.image} />
            <div className="min-w-[200px] flex-1">
              <p className="font-display text-[18px] font-extrabold">{customerOffer.title}</p>
              <p className="text-[12px] text-muted">{customerOffer.location}</p>
              <dl className="mt-3 space-y-1.5 text-[12.5px]">
                <div className="flex justify-between gap-3 border-b border-line pb-1.5">
                  <dt className="text-muted">Your offer</dt>
                  <dd className="font-bold">{etb(customerOffer.yourOffer)}</dd>
                </div>
                <div className="flex justify-between gap-3 border-b border-line pb-1.5">
                  <dt className="text-muted">Seller counter</dt>
                  <dd className="font-bold">{etb(customerOffer.sellerCounter)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted">Offer valid until</dt>
                  <dd className="font-semibold">{customerOffer.validUntil}</dd>
                </div>
              </dl>
            </div>
          </div>

          <ol className="mt-5 grid grid-cols-4 gap-2 text-center text-[11px] font-semibold">
            {customerOffer.steps.map((step, index) => (
              <li key={step}>
                <span className={`mx-auto grid h-7 w-7 place-items-center rounded-full ${index < 2 ? "bg-ok text-white" : "bg-surface text-muted ring-1 ring-line"}`}>
                  {index < 2 ? <Check className="h-3.5 w-3.5" /> : index + 1}
                </span>
                <p className="mt-1 text-foreground/80">{step}</p>
              </li>
            ))}
          </ol>

          <div className="mt-4 flex flex-wrap gap-2">
            <button className="inline-flex h-10 items-center rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream" type="button">
              Accept counter at {etb(customerOffer.sellerCounter)}
            </button>
            <button className="inline-flex h-10 items-center rounded-xl border border-line px-4 text-[12.5px] font-semibold" type="button">
              Make a new offer
            </button>
            <Link className="inline-flex h-10 items-center gap-2 rounded-xl border border-line px-4 text-[12.5px] font-semibold" href="/messages">
              <MessageSquare className="h-4 w-4" /> Message agent
            </Link>
          </div>
        </Panel>

        <Panel title="Negotiation History">
          <ol className="space-y-3">
            {history.map((item) => (
              <li className="rounded-xl border border-line px-3 py-2.5 text-[12.5px]" key={item.time}>
                <p className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{item.action}</span>
                  <span className="text-[11.5px] text-muted">by {item.party}</span>
                  <span className="ml-auto font-bold">{item.amount}</span>
                </p>
                <p className="mt-0.5 text-[11px] text-muted">{item.time}</p>
              </li>
            ))}
          </ol>
          <p className="mt-3 rounded-xl bg-brandsoft px-3 py-2.5 text-[12px] leading-5 text-foreground/80">
            When you accept, the seller confirms and the next step is a <Link className="font-semibold text-primary underline" href="/customer/reservations">reservation payment</Link>.
          </p>
        </Panel>
      </div>
    </PortalShell>
  )
}
