import type { Metadata } from "next"
import Link from "next/link"
import { MapPin, MessageSquare, Phone, Radio } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { MarketplaceMap } from "@/components/ee/marketplace-map"
import { Avatar, Metric, Panel, Pill } from "@/components/ee/ui"
import { agentAvailability } from "@/lib/agent-data"

export const metadata: Metadata = {
  title: "Agent Availability | EthioEstate Agent Workspace",
  description: "See which field agents are nearby, available or busy before you dispatch a viewing.",
}

export default function AgentAvailabilityPage() {
  return (
    <PortalShell portal="agent">
      <PageHeader
        actions={
          <Link className="inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-card px-4 text-[13px] font-semibold" href="/map">
            <MapPin className="h-4 w-4" /> Open map search
          </Link>
        }
        description="Real-time status and distance for field agents. Dispatch uses this list to pick the nearest available agent for a new lead."
        portal="agent"
        title="Agent Availability"
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <Metric icon={<Radio className="h-5 w-5" />} label="Available now" tone="green" value="36" />
        <Metric icon={<MapPin className="h-5 w-5" />} label="Nearby (5 km)" tone="gold" value="12" />
        <Metric label="Busy / on viewing" value="18" />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <Panel bodyClassName="p-0" title="Agents Near Bole">
          <ul className="divide-y divide-line">
            {agentAvailability.map((agent) => (
              <li className="flex flex-wrap items-center gap-3 p-4" key={agent.name}>
                <Avatar alt={agent.name} size={40} src={agent.avatar} ring={false} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-bold">{agent.name}</p>
                  <p className="text-[11px] text-muted">{agent.distance}</p>
                </div>
                <Pill tone={agent.tone}>{agent.status}</Pill>
                <div className="flex gap-1">
                  <a
                    aria-label={`Call ${agent.name}`}
                    className="grid h-8 w-8 place-items-center rounded-lg border border-line text-primary"
                    href="tel:+251911234567"
                  >
                    <Phone className="h-3.5 w-3.5" />
                  </a>
                  <Link
                    aria-label={`Message ${agent.name}`}
                    className="grid h-8 w-8 place-items-center rounded-lg border border-line text-primary"
                    href="/agent/messages"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Coverage Map">
          <div className="relative h-[320px] overflow-hidden rounded-xl border border-line bg-surface">
            <MarketplaceMap
              center={[38.79, 9.0]}
              className="absolute inset-0"
              pins={[
                { slug: "samuel", label: "Samuel K.", lat: 8.995, lng: 38.79 },
                { slug: "lidiya", label: "Lidiya T.", lat: 9.01, lng: 38.77 },
                { slug: "bereket", label: "Bereket A.", lat: 9.03, lng: 38.81 },
              ]}
              zoom={12.4}
            />
          </div>
          <p className="mt-2 text-[11.5px] leading-5 text-muted">
            Positions refresh every 60 seconds while an agent is on an active assignment.
          </p>
        </Panel>
      </div>
    </PortalShell>
  )
}
