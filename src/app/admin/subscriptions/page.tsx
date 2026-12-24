import type { Metadata } from "next"
import { CreditCard, Crown } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Metric, Panel, Pill } from "@/components/ee/ui"
import { etb } from "@/lib/ee-data"
import { adminSubscribers, adminSubscriptionPlans } from "@/lib/admin-data"

export const metadata: Metadata = {
  title: "Subscriptions & Plans | EthioEstate Administration",
  description: "Manage membership plan pricing, subscribers and recurring revenue.",
}

export default function AdminSubscriptionsPage() {
  const revenue = adminSubscriptionPlans.reduce((sum, plan) => sum + plan.revenue, 0)

  return (
    <PortalShell portal="admin">
      <PageHeader
        description="Membership plans for agents and agencies: pricing, subscriber counts and monthly recurring revenue."
        portal="admin"
        title="Subscriptions & Plans"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={<Crown className="h-5 w-5" />} label="Active subscribers" value={adminSubscriptionPlans.reduce((sum, plan) => sum + plan.subscribers, 0)} />
        <Metric icon={<CreditCard className="h-5 w-5" />} label="Monthly recurring revenue" tone="green" value={etb(revenue)} />
        <Metric label="Churn (30 days)" tone="gold" value="1.8%" />
        <Metric label="Past-due accounts" tone="red" value={adminSubscribers.filter((s) => s.status === "Past due").length} />
      </div>

      <Panel className="mt-5" title="Plan Performance">
        <ul className="grid gap-3 sm:grid-cols-3">
          {adminSubscriptionPlans.map((plan) => (
            <li className="rounded-2xl border border-line bg-surface/50 p-4" key={plan.name}>
              <p className="font-display text-[15px] font-extrabold">{plan.name}</p>
              <p className="text-[11.5px] text-muted">{etb(plan.price)} / month</p>
              <p className="mt-3 font-display text-[24px] font-extrabold">{plan.subscribers}</p>
              <p className="text-[11px] text-muted">subscribers</p>
              <p className="mt-2 text-[12px] font-bold text-primary">{etb(plan.revenue)} / month</p>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel className="mt-5" bodyClassName="p-0" title={`Recent Subscribers (${adminSubscribers.length})`}>
        <ul className="divide-y divide-line">
          {adminSubscribers.map((sub) => (
            <li className="flex flex-wrap items-center gap-4 p-4 text-[12.5px]" key={sub.name}>
              <div className="min-w-[190px] flex-1">
                <p className="font-bold">{sub.name}</p>
                <p className="text-[11.5px] text-muted">{sub.plan} plan · since {sub.since}</p>
              </div>
              <span className="font-bold">{etb(sub.amount)} / month</span>
              <span className="text-[11.5px] text-muted">Next: {sub.next}</span>
              <Pill tone={sub.status === "Active" ? "green" : "red"}>{sub.status}</Pill>
              <button className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-[12px] font-semibold hover:border-primary/40" type="button">
                Manage plan
              </button>
            </li>
          ))}
        </ul>
      </Panel>
    </PortalShell>
  )
}
