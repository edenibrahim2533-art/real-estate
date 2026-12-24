import type { Metadata } from "next"
import { Check, Crown, ReceiptText } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Metric, Panel, Pill } from "@/components/ee/ui"
import { etb } from "@/lib/ee-data"
import { agentPlans } from "@/lib/agent-data"

export const metadata: Metadata = {
  title: "Plans & Billing | EthioEstate Agency Workspace",
  description: "Compare agency subscription plans, switch tiers and review monthly invoices.",
}

const invoices = [
  { id: "INV-2026-012", period: "Dec 2026", plan: "Professional", amount: 4990, status: "Paid", date: "Dec 01, 2026" },
  { id: "INV-2026-011", period: "Nov 2026", plan: "Professional", amount: 4990, status: "Paid", date: "Nov 01, 2026" },
  { id: "INV-2026-010", period: "Oct 2026", plan: "Starter", amount: 1990, status: "Paid", date: "Oct 01, 2026" },
  { id: "INV-2027-001", period: "Jan 2027", plan: "Professional", amount: 4990, status: "Scheduled", date: "Jan 01, 2027" },
]

export default function AgencyPlansPage() {
  return (
    <PortalShell portal="agency">
      <PageHeader
        description="Pick the plan that matches your team size. Annual billing saves 20% and includes the same listing and credit limits each month."
        portal="agency"
        title="Plans & Billing"
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <Metric icon={<Crown className="h-5 w-5" />} label="Current plan" tone="gold" value="Professional" />
        <Metric label="Monthly cost" value={etb(4990)} />
        <Metric label="Next invoice" tone="green" value="Jan 01, 2027" />
      </div>

      <Panel
        className="mt-5"
        action={
          <span className="flex rounded-lg border border-line p-0.5 text-[11px] font-semibold">
            <span className="rounded-md px-2 py-0.5 text-muted">Monthly</span>
            <span className="rounded-md bg-primary px-2 py-0.5 text-cream">Annual · Save 20%</span>
          </span>
        }
        icon={<Crown className="h-4 w-4 text-primary" />}
        title="Agency Subscription"
      >
        <ul className="grid gap-3 lg:grid-cols-3">
          {agentPlans.map((plan) => (
            <li
              className={`relative flex flex-col rounded-2xl border p-4 ${
                plan.current ? "border-primary bg-brandsoft/60 shadow-card" : "border-line bg-card"
              }`}
              key={plan.name}
            >
              {plan.current && (
                <span className="absolute -top-2 left-1/2 -translate-x-1/2 rounded-full bg-gold px-2 py-0.5 text-[9.5px] font-extrabold text-deep">
                  Most popular
                </span>
              )}
              <p className="text-[14px] font-extrabold">{plan.name}</p>
              <p className="text-[11px] text-muted">{plan.audience}</p>
              <p className="mt-2 font-display text-[22px] font-extrabold text-foreground">
                {etb(plan.price)}
                <span className="text-[11px] font-medium text-muted"> /month</span>
              </p>
              <p className="text-[10.5px] text-muted">Billed annually</p>
              <ul className="mt-3 flex-1 space-y-1.5 text-[12px] text-foreground/80">
                {plan.features.map((feature) => (
                  <li className="flex gap-2" key={feature}>
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ok" /> {feature}
                  </li>
                ))}
              </ul>
              <button
                className={`mt-4 inline-flex h-10 items-center justify-center rounded-xl text-[12.5px] font-bold ${
                  plan.current ? "bg-primary text-cream" : "border border-line text-foreground"
                }`}
                type="button"
              >
                {plan.current ? "Current plan" : plan.cta}
              </button>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel className="mt-5" bodyClassName="p-0" icon={<ReceiptText className="h-4 w-4 text-primary" />} title="Billing History">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-[12.5px]">
            <thead className="border-b border-line text-[11px] uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Invoice</th>
                <th className="px-4 py-2.5 font-semibold">Period</th>
                <th className="px-4 py-2.5 font-semibold">Plan</th>
                <th className="px-4 py-2.5 font-semibold">Amount</th>
                <th className="px-4 py-2.5 font-semibold">Date</th>
                <th className="px-4 py-2.5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {invoices.map((invoice) => (
                <tr key={invoice.id}>
                  <td className="px-4 py-3 font-bold whitespace-nowrap">{invoice.id}</td>
                  <td className="px-4 py-3">{invoice.period}</td>
                  <td className="px-4 py-3 text-muted">{invoice.plan}</td>
                  <td className="px-4 py-3 font-bold whitespace-nowrap">{etb(invoice.amount)}</td>
                  <td className="px-4 py-3 text-muted whitespace-nowrap">{invoice.date}</td>
                  <td className="px-4 py-3">
                    <Pill tone={invoice.status === "Paid" ? "green" : "gold"}>{invoice.status}</Pill>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </PortalShell>
  )
}
