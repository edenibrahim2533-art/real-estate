import type { Metadata } from "next"
import { Star } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Donut, Panel, Pill } from "@/components/ee/ui"
import { agentCreditLedger } from "@/lib/agent-data"

export const metadata: Metadata = {
  title: "Lead Credits | EthioEstate Agent Workspace",
  description: "Check your lead credit balance, unlock verified leads and review credit transactions.",
}

export default function AgentCreditsPage() {
  return (
    <PortalShell portal="agent">
      <PageHeader
        description="Lead credits let you unlock contact details for verified buyers and renters. Your Professional plan adds 200 credits every month."
        portal="agent"
        title="Lead Credits"
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        <Panel icon={<Star className="h-4 w-4 text-primary" />} title="Credit Balance">
          <div className="flex items-center gap-5">
            <Donut ariaLabel="350 of 500 credits available" color="#14523c" size={110} stroke={13} value={70}>
              <span>
                <span className="block font-display text-[20px] font-extrabold">350</span>
                <span className="block text-[10px] text-muted">Credits</span>
              </span>
            </Donut>
            <ul className="flex-1 space-y-2 text-[12.5px]">
              <li className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-primary" /> Available
                <span className="ml-auto font-bold">350</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-gold" /> Used (this month)
                <span className="ml-auto font-bold">150</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#cfe3d7]" /> Total (monthly)
                <span className="ml-auto font-bold">500</span>
              </li>
            </ul>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button className="inline-flex h-11 items-center justify-center rounded-xl bg-primary text-[12.5px] font-bold text-cream" type="button">
              Buy credits
            </button>
            <button className="inline-flex h-11 items-center justify-center rounded-xl border border-line text-[12.5px] font-semibold" type="button">
              Upgrade plan
            </button>
          </div>
          <p className="mt-3 text-[11.5px] leading-5 text-muted">
            Unlocking a standard lead costs 1 credit; premium inquiries cost 5. Unused credits roll over for 60 days.
          </p>
        </Panel>

        <Panel bodyClassName="p-0" title="Credit Transactions">
          <ul className="divide-y divide-line">
            {agentCreditLedger.map((row) => (
              <li className="flex flex-wrap items-center gap-3 px-4 py-3 text-[12.5px]" key={`${row.date}-${row.reason}`}>
                <span className="min-w-[180px] flex-1">
                  <span className="block font-semibold">{row.reason}</span>
                  <span className="block text-[11px] text-muted">{row.date}</span>
                </span>
                <Pill tone={row.credits > 0 ? "green" : "gold"}>{row.credits > 0 ? `+${row.credits}` : row.credits}</Pill>
                <span className="w-20 text-right text-[11.5px] text-muted">Bal. {row.balance}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </PortalShell>
  )
}
