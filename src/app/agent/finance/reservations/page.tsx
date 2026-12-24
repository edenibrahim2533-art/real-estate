import type { Metadata } from "next"
import { Check, FileSignature, KeyRound, Plus, ShieldCheck, Wallet } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader, RouteTabs } from "@/components/ee/page-header"
import { Panel, Pill } from "@/components/ee/ui"
import { IMG, etb } from "@/lib/ee-data"

export const metadata: Metadata = {
  title: "Reservations & Wallet | EthioEstate Agent Workspace",
  description: "Reservation holding wallet, client reservation payments and e-signed reservation agreements.",
}

const tabs = [
  { label: "Finance Overview", href: "/agent/finance" },
  { label: "Commissions", href: "/agent/finance/commissions" },
  { label: "Referrals", href: "/agent/finance/referrals" },
  { label: "Reservations & Wallet", href: "/agent/finance/reservations" },
  { label: "Leases & Rentals", href: "/agent/finance/leases" },
  { label: "Payment Schedules", href: "/agent/finance/payments" },
]

const methods = ["Telebirr", "CBE Birr", "Chapa", "SantimPay"]

export default function AgentReservationsPage() {
  return (
    <PortalShell portal="agent">
      <PageHeader
        description="Client reservation payments sit in a holding wallet until the reservation agreement is verified and e-signed."
        portal="agent"
        title="Reservations & Wallet"
      />
      <RouteTabs tabs={tabs} />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_minmax(0,0.95fr)]">
        <Panel icon={<Wallet className="h-4 w-4 text-primary" />} title="Reservation Holding Wallet">
          <div className="rounded-2xl bg-gradient-to-br from-deep to-forest p-5 text-cream">
            <p className="text-[11.5px] uppercase tracking-wide text-cream/60">Wallet balance</p>
            <p className="font-display text-[30px] font-extrabold leading-tight">ETB 24,000.00</p>
            <p className="text-[12px] text-cream/70">Securely held client payments for property reservations.</p>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <button className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-gold text-[12px] font-bold text-deep" type="button">
              <Plus className="h-3.5 w-3.5" /> Top up
            </button>
            <button className="inline-flex h-10 items-center justify-center rounded-xl border border-line text-[12px] font-semibold" type="button">
              Withdraw
            </button>
            <button className="inline-flex h-10 items-center justify-center rounded-xl border border-line text-[12px] font-semibold" type="button">
              History
            </button>
          </div>
        </Panel>

        <Panel icon={<KeyRound className="h-4 w-4 text-primary" />} title="Make Reservation Payment">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt="" className="h-16 w-24 rounded-xl object-cover" src={IMG.apartment} />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-bold">2 Bedroom Apartment</p>
              <p className="text-[11.5px] text-muted">Bole, Addis Ababa</p>
            </div>
            <div className="text-right">
              <p className="text-[10.5px] text-muted">Reservation amount</p>
              <p className="font-display text-[16px] font-extrabold">{etb(100_000)}</p>
              <Pill tone="green">✓ Reservation active</Pill>
            </div>
          </div>
          <p className="mt-4 text-[12px] font-bold">Choose payment method</p>
          <ul className="mt-2 grid grid-cols-2 gap-2">
            {methods.map((method, index) => (
              <li
                className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-[12.5px] font-semibold ${
                  index === 0 ? "border-primary bg-brandsoft text-primary" : "border-line text-foreground/80"
                }`}
                key={method}
              >
                <span className={`grid h-4 w-4 place-items-center rounded-full border ${index === 0 ? "border-primary" : "border-line"}`}>
                  {index === 0 && <span className="h-2 w-2 rounded-full bg-primary" />}
                </span>
                {method}
              </li>
            ))}
          </ul>
          <button className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-[13px] font-bold text-cream" type="button">
            Pay {etb(100_000)} →
          </button>
        </Panel>

        <Panel icon={<ShieldCheck className="h-4 w-4 text-primary" />} title="Verification & Agreement">
          <ul className="space-y-3">
            <li className="flex items-start gap-3">
              <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ok text-white"><Check className="h-3.5 w-3.5" /></span>
              <div className="min-w-0 flex-1">
                <p className="text-[12.5px] font-bold">OTP Verification</p>
                <p className="text-[11.5px] text-muted">6-digit code sent to +251 9** *** 321</p>
              </div>
              <span className="text-[11.5px] font-semibold text-primary">Edit</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ok text-white"><Check className="h-3.5 w-3.5" /></span>
              <div>
                <p className="text-[12.5px] font-bold">Review agreement</p>
                <p className="text-[11.5px] text-muted">Reservation &amp; payment terms</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-goldsoft text-[11px] font-bold text-golddeep ring-2 ring-gold">3</span>
              <div>
                <p className="text-[12.5px] font-bold">E-Signature</p>
                <p className="text-[11.5px] text-muted">Sign the agreement digitally</p>
              </div>
            </li>
          </ul>
          <div className="mt-3 grid h-16 place-items-center rounded-xl border border-dashed border-line bg-surface/60 text-muted">
            <FileSignature className="h-5 w-5" />
          </div>
          <button className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-[13px] font-bold text-cream" type="button">
            <ShieldCheck className="h-4 w-4" /> Confirm &amp; hold reservation
          </button>
        </Panel>
      </div>
    </PortalShell>
  )
}
