import type { Metadata } from "next"
import { CreditCard, Download, Landmark, Smartphone, Wallet } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Metric, Panel, Pill } from "@/components/ee/ui"
import { etb } from "@/lib/ee-data"
import { tenantLease, tenantPayments } from "@/lib/tenant-data"

export const metadata: Metadata = {
  title: "Rent Payments | EthioEstate Tenant Portal",
  description: "Pay monthly rent, review due dates and download rent receipts.",
}

const methods = [
  { name: "Telebirr", desc: "Instant · No fee", icon: Smartphone, active: true },
  { name: "CBE Birr", desc: "Commercial Bank of Ethiopia", icon: Landmark, active: false },
  { name: "Chapa", desc: "Card or wallet · secure", icon: CreditCard, active: false },
  { name: "SantimPay", desc: "Local gateway · instant", icon: Wallet, active: false },
]

export default function TenantPaymentsPage() {
  const next = tenantPayments.find((payment) => payment.status !== "Paid")
  const paid = tenantPayments.filter((payment) => payment.status === "Paid")

  return (
    <PortalShell portal="tenant">
      <PageHeader
        description="Rent is due on the 5th of every month. Pay in-app and your landlord and the agency are notified instantly."
        portal="tenant"
        title="Rent Payments"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={<CreditCard className="h-5 w-5" />} label="Monthly rent" value={etb(tenantLease.monthlyRent)} />
        <Metric label="Next due" tone="gold" value={tenantLease.nextPayment} />
        <Metric label="Paid this lease" tone="green" value={etb(paid.reduce((sum, payment) => sum + payment.amount, 0))} />
        <Metric label="Deposit held" value={etb(tenantLease.deposit)} />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        <Panel icon={<CreditCard className="h-4 w-4 text-primary" />} title="Pay Rent">
          {next ? (
            <>
              <div className="rounded-2xl bg-gradient-to-br from-deep to-forest p-5 text-cream">
                <p className="text-[11.5px] uppercase tracking-wide text-cream/60">{next.period} rent</p>
                <p className="font-display text-[30px] font-extrabold leading-tight">{etb(next.amount)}</p>
                <p className="text-[12px] text-cream/70">Due {next.due} · {next.status}</p>
              </div>
              <p className="mt-4 text-[12px] font-bold">Choose payment method</p>
              <ul className="mt-2 grid grid-cols-2 gap-2">
                {methods.map(({ name, desc, icon: Icon, active }) => (
                  <li className={`rounded-xl border px-3 py-2.5 ${active ? "border-primary bg-brandsoft" : "border-line"}`} key={name}>
                    <span className="flex items-center gap-2 text-[12.5px] font-bold">
                      <Icon className="h-4 w-4 text-primary" /> {name}
                    </span>
                    <span className="mt-0.5 block text-[10.5px] text-muted">{desc}</span>
                  </li>
                ))}
              </ul>
              <button className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-[13px] font-bold text-cream" type="button">
                <CreditCard className="h-4 w-4" /> Pay {etb(next.amount)} with Telebirr
              </button>
              <p className="mt-2 text-[11.5px] leading-5 text-muted">A receipt is issued immediately and added to your history.</p>
            </>
          ) : (
            <p className="text-[12.5px] text-muted">You are all paid up for this lease.</p>
          )}
        </Panel>

        <Panel bodyClassName="p-0" title="Payment History & Schedule">
          <ul className="divide-y divide-line text-[12.5px]">
            {tenantPayments.map((payment) => (
              <li className="flex flex-wrap items-center gap-3 px-4 py-3" key={payment.period}>
                <span className="min-w-[120px] flex-1">
                  <span className="block font-bold">{payment.period}</span>
                  <span className="block text-[11px] text-muted">Due {payment.due}{payment.receipt !== "—" ? ` · ${payment.receipt} · ${payment.method}` : ""}</span>
                </span>
                <span className="font-bold whitespace-nowrap">{etb(payment.amount)}</span>
                <Pill tone={payment.tone}>{payment.status}</Pill>
                {payment.status === "Paid" ? (
                  <button aria-label={`Download receipt for ${payment.period}`} className="grid h-9 w-9 place-items-center rounded-lg border border-line text-primary" type="button">
                    <Download className="h-4 w-4" />
                  </button>
                ) : (
                  <span className="grid h-9 w-9 place-items-center rounded-lg border border-dashed border-line text-muted">
                    <CreditCard className="h-4 w-4" />
                  </span>
                )}
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </PortalShell>
  )
}
