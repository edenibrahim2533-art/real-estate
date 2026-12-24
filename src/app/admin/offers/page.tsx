import type { Metadata } from "next"
import Link from "next/link"
import { Handshake, Wallet } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Card, Metric, Panel, Pill } from "@/components/ee/ui"
import { etb } from "@/lib/ee-data"
import { adminOffers } from "@/lib/admin-data"

export const metadata: Metadata = {
  title: "Offers & Reservations | EthioEstate Administration",
  description: "Monitor offers, reservations and wallet-held deposits across the marketplace.",
}

export default function AdminOffersPage() {
  const offers = adminOffers.filter((row) => row.type === "Offer")
  const reservations = adminOffers.filter((row) => row.type === "Reservation")

  return (
    <PortalShell portal="admin">
      <PageHeader
        description="Offers under review and reservation deposits held in the marketplace wallet. Finance can release, refund or escalate any record."
        portal="admin"
        title="Offers & Reservations"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={<Handshake className="h-5 w-5" />} label="Offers (30 days)" tone="gold" value="418" />
        <Metric label="Reservations" tone="green" value="126" />
        <Metric icon={<Wallet className="h-5 w-5" />} label="Wallet held" tone="green" value={etb(18_750_000)} />
        <Metric label="Awaiting review" tone="gold" value={offers.filter((o) => o.status === "Under Review").length} />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Panel bodyClassName="p-0" title={`All Offers & Reservations (${adminOffers.length})`}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-left text-[12px]">
              <thead className="border-b border-line text-[10.5px] uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Ref.</th>
                  <th className="px-2 py-2.5 font-semibold">Property</th>
                  <th className="px-2 py-2.5 font-semibold">Client</th>
                  <th className="px-2 py-2.5 font-semibold">Type</th>
                  <th className="px-2 py-2.5 font-semibold">Amount</th>
                  <th className="px-2 py-2.5 font-semibold">Status</th>
                  <th className="px-4 py-2.5 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {adminOffers.map((row) => (
                  <tr key={row.ref}>
                    <td className="px-4 py-3 font-bold whitespace-nowrap">{row.ref}</td>
                    <td className="px-2 py-3">
                      <span className="block font-semibold">{row.title}</span>
                      <span className="text-[10.5px] text-muted">{row.area}</span>
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap">{row.client}</td>
                    <td className="px-2 py-3"><Pill tone={row.type === "Offer" ? "gold" : "green"}>{row.type}</Pill></td>
                    <td className="px-2 py-3 font-bold whitespace-nowrap">{row.amount}</td>
                    <td className="px-2 py-3"><Pill tone={row.tone}>{row.status}</Pill></td>
                    <td className="px-4 py-3">
                      <button className="inline-flex h-8 items-center rounded-lg border border-line px-2.5 text-[11.5px] font-semibold hover:border-primary/40" type="button">
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <div className="space-y-5">
          <Card className="bg-gradient-to-br from-deep to-forest p-5 text-cream">
            <p className="flex items-center gap-2 text-[12.5px] font-semibold text-cream/75">
              <Wallet className="h-4 w-4 text-gold" /> Holding wallet
            </p>
            <p className="mt-3 text-[11.5px] uppercase tracking-wide text-cream/60">Balance</p>
            <p className="font-display text-[28px] font-extrabold leading-tight">{etb(18_750_000)}</p>
            <p className="text-[12px] text-cream/70">Deposits held for {reservations.length} active reservations in this view.</p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Link className="inline-flex h-10 items-center justify-center rounded-xl bg-cream text-[12px] font-bold text-deep" href="/admin/payments">
                Open payments
              </Link>
              <button className="inline-flex h-10 items-center justify-center rounded-xl border border-cream/30 text-[12px] font-bold text-cream" type="button">
                Reconciliation
              </button>
            </div>
          </Card>
          <Panel title="Reservation rules">
            <ul className="space-y-2 text-[12px] leading-5 text-foreground/80">
              <li>• Deposits release only after both parties confirm the agreement.</li>
              <li>• Refunds require a finance role and a written reason in the audit log.</li>
              <li>• Disputed reservations stay held until support closes the case.</li>
            </ul>
          </Panel>
        </div>
      </div>
    </PortalShell>
  )
}
