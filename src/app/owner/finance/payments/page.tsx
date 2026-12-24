import type { Metadata } from "next"
import { Check, CreditCard, Landmark, Smartphone, Wallet } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader, RouteTabs } from "@/components/ee/page-header"
import { Panel, Pill } from "@/components/ee/ui"
import { etb } from "@/lib/ee-data"
import { ownerPaymentMethods, ownerTransactions } from "@/lib/owner-data"

export const metadata: Metadata = {
  title: "Payments | EthioEstate Owner Portal",
  description: "Pay reservation, contract and service invoices with Telebirr, CBE Birr, Chapa or SantimPay.",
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

const icons: Record<string, typeof Wallet> = {
  Telebirr: Smartphone,
  "CBE Birr": Landmark,
  Chapa: CreditCard,
  SantimPay: Wallet,
}

const paid = ownerTransactions.filter((row) => row.status === "Paid" || row.status === "Success").slice(0, 4)

export default function OwnerPaymentsPage() {
  return (
    <PortalShell portal="owner">
      <PageHeader
        description="Pay for reservations, contracts and listing services. Every payment returns an instant receipt in your transaction ledger."
        portal="owner"
        title="Payments"
      />
      <RouteTabs tabs={financeTabs} />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <Panel icon={<CreditCard className="h-4 w-4 text-primary" />} title="Make a Payment">
          <ol className="flex items-center gap-1 text-[11px] font-semibold">
            {["Reserve", "Pay", "Confirm"].map((step, index) => (
              <li className="flex flex-1 items-center gap-1.5" key={step}>
                <span
                  className={`grid h-6 w-6 place-items-center rounded-full ${
                    index < 2 ? "bg-primary text-cream" : "bg-surface text-muted ring-1 ring-line"
                  }`}
                >
                  {index === 0 ? <Check className="h-3.5 w-3.5" /> : index + 1}
                </span>
                {step}
                {index < 2 && <span aria-hidden="true" className="h-px flex-1 bg-line" />}
              </li>
            ))}
          </ol>

          <p className="mt-4 text-[12px] font-semibold">Choose payment method</p>
          <ul className="mt-2 grid gap-2 sm:grid-cols-2">
            {ownerPaymentMethods.map(({ name, desc, active }) => {
              const Icon = icons[name] ?? Wallet
              return (
                <li
                  className={`rounded-xl border px-3 py-2.5 ${active ? "border-primary bg-brandsoft" : "border-line"}`}
                  key={name}
                >
                  <span className="flex items-center gap-2 text-[12.5px] font-bold">
                    <Icon className="h-4 w-4 text-primary" /> {name}
                    {active && <Pill className="ml-auto" tone="green">Selected</Pill>}
                  </span>
                  <span className="mt-0.5 block text-[10.5px] leading-4 text-muted">{desc}</span>
                </li>
              )
            })}
          </ul>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface/60 p-3">
            <div>
              <p className="text-[11.5px] text-muted">Amount to pay</p>
              <p className="font-display text-[22px] font-extrabold">{etb(250_000)}</p>
              <p className="text-[11px] text-muted">Reservation · Sunrise Residence Unit A-304 · ≈ USD 1,737.00</p>
            </div>
            <button className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-[13px] font-bold text-cream" type="button">
              <CreditCard className="h-4 w-4" /> Pay now
            </button>
          </div>
        </Panel>

        <Panel bodyClassName="p-0" title="Payment History">
          <ul className="divide-y divide-line text-[12.5px]">
            {paid.map((row) => (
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
      </div>
    </PortalShell>
  )
}
