import type { Metadata } from "next"
import { Handshake, TrendingUp } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Donut, Metric, Panel, Pill } from "@/components/ee/ui"
import { etb } from "@/lib/ee-data"
import { adminCommissionPayouts, adminCommissionSplit, adminReferrals } from "@/lib/admin-data"

export const metadata: Metadata = {
  title: "Commissions & Referrals | EthioEstate Administration",
  description: "Automated four-party commission splits, agent payouts and referral bonus approvals.",
}

export default function AdminCommissionsPage() {
  return (
    <PortalShell portal="admin">
      <PageHeader
        description="Automated four-party splits, agent payout records and referral bonuses that need approval before payment."
        portal="admin"
        title="Commissions & Referrals"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={<Handshake className="h-5 w-5" />} label="Commission earned (30 days)" tone="green" value={etb(1_000_000)} />
        <Metric label="Paid to agents" tone="gold" value={etb(267_500)} />
        <Metric label="Scheduled" value={etb(192_000)} />
        <Metric icon={<TrendingUp className="h-5 w-5" />} label="Referral bonuses pending" tone="gold" value={etb(72_000)} />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Panel icon={<Handshake className="h-4 w-4 text-primary" />} title="Commission Split">
          <div className="flex items-center gap-4">
            <Donut ariaLabel="Total commission ETB 1,000,000" color="#14523c" size={104} stroke={13} value={100}>
              <span>
                <span className="block font-display text-[15px] font-extrabold">ETB</span>
                <span className="block font-display text-[12px] font-extrabold">1,000,000</span>
                <span className="block text-[9.5px] text-muted">Total</span>
              </span>
            </Donut>
            <ul className="flex-1 space-y-2 text-[12px]">
              {adminCommissionSplit.map((part) => (
                <li className="flex items-center gap-2" key={part.label}>
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: part.color }} />
                  <span className="flex-1">{part.label}</span>
                  <span className="font-bold">{etb(part.amount)}</span>
                </li>
              ))}
            </ul>
          </div>
        </Panel>

        <Panel bodyClassName="p-0" className="xl:col-span-2" title="Agent Commission Payouts">
          <ul className="divide-y divide-line">
            {adminCommissionPayouts.map((row) => (
              <li className="flex flex-wrap items-center gap-3 p-4 text-[12.5px]" key={row.ref}>
                <div className="min-w-[190px] flex-1">
                  <p className="font-bold">{row.ref} · {row.property}</p>
                  <p className="text-[11.5px] text-muted">Agent: {row.agent} · {row.date}</p>
                </div>
                <div className="text-right text-[11.5px]">
                  <p className="text-muted">Total {etb(row.total)}</p>
                  <p className="font-bold">Share {etb(row.share)}</p>
                </div>
                <Pill tone={row.tone}>{row.status}</Pill>
                <button className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-[12px] font-semibold hover:border-primary/40" type="button">
                  {row.status === "Paid" ? "Receipt" : "Release"}
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel className="mt-5" bodyClassName="p-0" title="Referral Bonuses">
        <ul className="divide-y divide-line">
          {adminReferrals.map((item) => (
            <li className="flex flex-wrap items-center gap-3 p-4 text-[12.5px]" key={item.ref}>
              <div className="min-w-[190px] flex-1">
                <p className="font-bold">{item.ref} · {item.property}</p>
                <p className="text-[11.5px] text-muted">Referred by {item.by}</p>
              </div>
              <span className="font-bold">{etb(item.bonus)}</span>
              <Pill tone={item.tone}>{item.status}</Pill>
              {item.status === "Pending" && (
                <button className="inline-flex h-9 items-center rounded-lg bg-primary px-3 text-[12px] font-bold text-cream" type="button">
                  Approve bonus
                </button>
              )}
            </li>
          ))}
        </ul>
      </Panel>
    </PortalShell>
  )
}
