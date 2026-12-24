import type { Metadata } from "next"
import { Check, Crown, Rocket, Sparkles, Star } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Card, IconBox, Panel, Pill } from "@/components/ee/ui"
import { agentBoosts, agentPlans } from "@/lib/agent-data"

export const metadata: Metadata = {
  title: "Subscription & Boosts | EthioEstate Agent Workspace",
  description: "Manage your agent subscription plan and promote listings with featured boosts.",
}

export default function AgentSubscriptionPage() {
  return (
    <PortalShell portal="agent">
      <PageHeader
        description="Your plan sets listing limits and lead credits per month. Boosts put individual listings in front of more buyers."
        portal="agent"
        title="Subscription & Boosts"
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-5">
          <Panel
            action={
              <span className="flex rounded-lg border border-line p-0.5 text-[11px] font-semibold">
                <span className="rounded-md px-2 py-0.5 text-muted">Monthly</span>
                <span className="rounded-md bg-primary px-2 py-0.5 text-cream">Annual · Save 20%</span>
              </span>
            }
            icon={<Crown className="h-4 w-4 text-primary" />}
            title="Agent Subscription"
          >
            <ul className="grid gap-3 sm:grid-cols-3">
              {agentPlans.map((plan) => (
                <li
                  className={`relative flex flex-col rounded-2xl border p-3.5 ${
                    plan.current ? "border-primary bg-brandsoft/60 shadow-card" : "border-line bg-card"
                  }`}
                  key={plan.name}
                >
                  {plan.current && (
                    <span className="absolute -top-2 left-1/2 -translate-x-1/2 rounded-full bg-gold px-2 py-0.5 text-[9.5px] font-extrabold text-deep">
                      Your plan
                    </span>
                  )}
                  <p className="text-[13px] font-extrabold">{plan.name}</p>
                  <p className="text-[10.5px] text-muted">{plan.audience}</p>
                  <p className="mt-2 font-display text-[18px] font-extrabold text-foreground">
                    ETB {plan.price.toLocaleString("en-US")}
                    <span className="text-[10.5px] font-medium text-muted"> /month</span>
                  </p>
                  <p className="text-[10px] text-muted">Billed annually</p>
                  <ul className="mt-2 flex-1 space-y-1 text-[10.5px] text-foreground/80">
                    {plan.features.map((feature) => (
                      <li className="flex gap-1.5" key={feature}>
                        <Check className="mt-0.5 h-3 w-3 shrink-0 text-ok" /> {feature}
                      </li>
                    ))}
                  </ul>
                  <button
                    className={`mt-3 inline-flex h-9 items-center justify-center rounded-xl text-[11.5px] font-bold ${
                      plan.current ? "bg-primary text-cream" : "border border-line text-foreground"
                    }`}
                    type="button"
                  >
                    {plan.cta}
                  </button>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel icon={<Rocket className="h-4 w-4 text-primary" />} title="Featured & Boosts">
            <p className="text-[11.5px] text-muted">Boost a listing to increase views and inquiries. Active boosts show a countdown on the listing.</p>
            <ul className="mt-3 space-y-2.5">
              {agentBoosts.map((boost) => (
                <li className="flex items-center gap-3 rounded-xl border border-line px-3 py-2.5" key={boost.name}>
                  <IconBox className="h-9 w-9" tone="gold"><Sparkles className="h-4 w-4" /></IconBox>
                  <div className="min-w-0 flex-1">
                    <p className="text-[12.5px] font-bold">{boost.name}</p>
                    <p className="text-[11px] text-muted">{boost.detail}</p>
                  </div>
                  <span className="text-[12.5px] font-bold">{boost.price}</span>
                  <button className="inline-flex h-8 items-center rounded-lg bg-gold px-3 text-[11.5px] font-bold text-deep" type="button">
                    Boost
                  </button>
                </li>
              ))}
            </ul>
          </Panel>
        </div>

        <div className="space-y-5">
          <Panel icon={<Star className="h-4 w-4 text-primary" />} title="SuperAgent Status">
            <div className="flex items-center gap-3">
              <IconBox className="h-11 w-11" tone="gold"><Crown className="h-5 w-5" /></IconBox>
              <div>
                <p className="text-[13px] font-bold">You are a SuperAgent</p>
                <p className="text-[11.5px] text-muted">Verified &amp; trusted agent</p>
              </div>
            </div>
            <ul className="mt-3 space-y-1.5 text-[12px] text-foreground/80">
              {["Higher listing visibility", "Priority in lead dispatch", "Exclusive leads", "Manage badge"].map((item) => (
                <li className="flex items-center gap-2" key={item}>
                  <Check className="h-3.5 w-3.5 text-ok" /> {item}
                </li>
              ))}
            </ul>
          </Panel>

          <Card className="p-4">
            <p className="flex items-center gap-2 font-display text-[14px] font-bold">
              <Crown className="h-4 w-4 text-primary" /> Current plan
            </p>
            <p className="mt-2 text-[12.5px] font-bold">Professional</p>
            <p className="text-[11.5px] text-muted">Valid until Mar 31, 2027</p>
            <Pill className="mt-2" tone="green">Auto-renew on</Pill>
            <p className="mt-3 text-[11.5px] leading-5 text-muted">
              Need a team plan for several agents? Agency plans are managed in the{" "}
              <a className="font-semibold text-primary underline" href="/agency/plans">agency workspace</a>.
            </p>
          </Card>
        </div>
      </div>
    </PortalShell>
  )
}
