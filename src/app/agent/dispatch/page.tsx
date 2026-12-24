import type { Metadata } from "next"
import Link from "next/link"
import { CalendarClock, Check, Clock, Navigation, Radio, Sparkles } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { MarketplaceMap } from "@/components/ee/marketplace-map"
import { Panel, Pill } from "@/components/ee/ui"
import { IMG } from "@/lib/ee-data"
import { agentDispatchSteps } from "@/lib/agent-data"

export const metadata: Metadata = {
  title: "Dispatch & Field Operations | EthioEstate Agent Workspace",
  description: "Monitor live lead dispatch, agent routes, GPS check-ins and field assignment progress.",
}

export default function AgentDispatchPage() {
  return (
    <PortalShell portal="agent">
      <PageHeader
        description="Auto-dispatch matches the nearest available agent to each new lead, with a manual override and a fallback queue when nobody accepts in time."
        portal="agent"
        title="Dispatch & Field Operations"
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <Panel icon={<Radio className="h-4 w-4 text-primary" />} title="Live Dispatch">
          <div className="flex flex-wrap gap-2">
            {["Auto Dispatch", "Manual Dispatch", "Fallback Queue"].map((mode, index) => (
              <span
                className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-[12px] font-semibold ${
                  index === 0 ? "bg-primary text-cream" : "border border-line text-foreground/75"
                }`}
                key={mode}
              >
                {index === 0 && <Sparkles className="h-3.5 w-3.5" />}
                {mode}
              </span>
            ))}
          </div>

          <ol className="mt-4 flex items-start gap-1">
            {agentDispatchSteps.map((step, index) => (
              <li className="flex flex-1 items-start" key={step.label}>
                <div className="text-center">
                  <span
                    className={`mx-auto grid h-7 w-7 place-items-center rounded-full ${
                      step.active ? "bg-gold text-deep" : step.done ? "bg-ok text-white" : "bg-surface text-muted ring-1 ring-line"
                    }`}
                  >
                    {step.done ? <Check className="h-3.5 w-3.5" /> : <Navigation className="h-3.5 w-3.5" />}
                  </span>
                  <p className="mt-1 text-[10.5px] font-semibold leading-3.5">{step.label}</p>
                  <p className="text-[10px] text-muted">{step.time}</p>
                </div>
                {index < agentDispatchSteps.length - 1 && <span aria-hidden="true" className="mt-3.5 h-px flex-1 bg-line" />}
              </li>
            ))}
          </ol>

          <div className="relative mt-4 h-[260px] overflow-hidden rounded-xl border border-line bg-surface">
            <MarketplaceMap
              center={[38.79, 8.995]}
              className="absolute inset-0"
              pins={[{ slug: "lead", label: "On-site · Bole", lat: 8.995, lng: 38.79 }]}
              selected="lead"
              zoom={13}
            />
            <span className="absolute bottom-3 left-3 rounded-lg bg-card/95 px-3 py-1.5 text-[11px] font-semibold shadow">
              Samuel K. · On-site · 11:05 AM
            </span>
          </div>
        </Panel>

        <div className="space-y-5">
          <Panel title="Active Field Assignment" action={<Pill tone="green" icon={<Check className="h-3 w-3" />}>On-site</Pill>}>
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt="" className="h-14 w-20 rounded-xl object-cover" src={IMG.apartment} />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-bold">3 Bedroom Apartment – Bole</p>
                <p className="text-[11.5px] text-muted">Lead: L-7862 · Assigned agent: Samuel K.</p>
              </div>
            </div>
            <ul className="mt-3 grid grid-cols-2 gap-2 text-[11.5px] text-muted">
              <li className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> Response: 15 min</li>
              <li className="flex items-center gap-1.5"><CalendarClock className="h-3.5 w-3.5" /> Fallback in: 10 min</li>
            </ul>
            <div className="mt-4 flex flex-wrap gap-2">
              <button className="inline-flex h-10 items-center rounded-xl bg-primary px-4 text-[12px] font-bold text-cream" type="button">
                Mark visit complete
              </button>
              <Link className="inline-flex h-10 items-center rounded-xl border border-line px-4 text-[12px] font-semibold" href="/agent/availability">
                Reassign agent
              </Link>
            </div>
          </Panel>

          <Panel title="Queue Health">
            <ul className="space-y-2.5 text-[12.5px]">
              <li className="flex items-center justify-between"><span>Unassigned leads</span><span className="font-bold">2</span></li>
              <li className="flex items-center justify-between"><span>Awaiting acceptance</span><span className="font-bold">1</span></li>
              <li className="flex items-center justify-between"><span>In fallback queue</span><span className="font-bold">0</span></li>
              <li className="flex items-center justify-between"><span>Median dispatch time</span><span className="font-bold">3 min</span></li>
            </ul>
          </Panel>
        </div>
      </div>
    </PortalShell>
  )
}
