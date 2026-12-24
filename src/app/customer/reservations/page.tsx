import type { Metadata } from "next"
import Link from "next/link"
import { CreditCard, ShieldCheck, Wallet } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Card, Metric, Panel, Pill } from "@/components/ee/ui"
import { etb } from "@/lib/ee-data"
import { customerReservations } from "@/lib/customer-data"

export const metadata: Metadata = {
  title: "Reservations | EthioEstate Customer Portal",
  description: "Track reservation deposits, confirm agreements and move a reserved home to contract.",
}

export default function CustomerReservationsPage() {
  return (
    <PortalShell portal="customer">
      <PageHeader
        actions={
          <Link className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-[13px] font-bold text-cream" href="/customer/payments">
            <CreditCard className="h-4 w-4" /> Make a payment
          </Link>
        }
        description="A reservation holds the property while contracts are prepared. Your deposit is protected in the EthioEstate holding wallet."
        portal="customer"
        title="Reservations"
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <Metric icon={<Wallet className="h-5 w-5" />} label="Confirmed reservations" tone="green" value={customerReservations.filter((r) => r.status === "Confirmed").length} />
        <Metric label="Held with EthioEstate" tone="gold" value={etb(750_000)} />
        <Metric label="Awaiting agreement" value="1" />
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        {customerReservations.map((reservation) => (
          <Panel key={reservation.ref} title={`${reservation.ref} · ${reservation.property}`} action={<Pill tone={reservation.status === "Confirmed" ? "green" : "gold"}>{reservation.status}</Pill>}>
            <dl className="grid grid-cols-2 gap-2 text-[12.5px]">
              <div className="rounded-xl bg-surface/70 px-3 py-2">
                <dt className="text-[10.5px] text-muted">Deposit</dt>
                <dd className="font-display text-[16px] font-extrabold text-primary">{etb(reservation.deposit)}</dd>
              </div>
              <div className="rounded-xl bg-surface/70 px-3 py-2">
                <dt className="text-[10.5px] text-muted">Agent</dt>
                <dd className="font-bold">{reservation.agent}</dd>
              </div>
              <div className="rounded-xl bg-surface/70 px-3 py-2">
                <dt className="text-[10.5px] text-muted">Date</dt>
                <dd className="font-bold">{reservation.date}</dd>
              </div>
              <div className="rounded-xl bg-surface/70 px-3 py-2">
                <dt className="text-[10.5px] text-muted">Next step</dt>
                <dd className="font-bold">{reservation.status === "Confirmed" ? "Contract review" : "Sign agreement"}</dd>
              </div>
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link className="inline-flex h-10 items-center rounded-xl bg-primary px-4 text-[12px] font-bold text-cream" href="/customer/contracts">
                {reservation.status === "Confirmed" ? "Open contracts" : "Review agreement"}
              </Link>
              <Link className="inline-flex h-10 items-center rounded-xl border border-line px-4 text-[12px] font-semibold" href="/messages">
                Message agent
              </Link>
            </div>
          </Panel>
        ))}
      </div>

      <Card className="mt-5 flex flex-wrap items-center gap-3 p-4 text-[12px] leading-5 text-foreground/80">
        <ShieldCheck className="h-5 w-5 shrink-0 text-primary" />
        <p className="min-w-0 flex-1">
          Deposits are refunded if the seller withdraws or the agreement cannot proceed. Contact support from Messages to open a dispute.
        </p>
        <Link className="inline-flex h-10 items-center rounded-xl border border-line px-4 font-semibold" href="/customer/transactions">
          View transactions
        </Link>
      </Card>
    </PortalShell>
  )
}
