import type { Metadata } from "next"
import Link from "next/link"
import { CalendarDays, CalendarPlus, Clock, MapPin, Video } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Metric, Panel, Pill } from "@/components/ee/ui"
import { agentViewings } from "@/lib/agent-data"

export const metadata: Metadata = {
  title: "Viewings & Appointments | EthioEstate Agent Workspace",
  description: "Prepare for upcoming property viewings, record on-site check-ins and manage virtual tours.",
}

const statusTone = { Confirmed: "green", Pending: "gold", Completed: "grey" } as const

export default function AgentViewingsPage() {
  const upcoming = agentViewings.filter((viewing) => viewing.status !== "Completed")
  const virtual = agentViewings.filter((viewing) => viewing.mode === "Virtual tour")

  return (
    <PortalShell portal="agent">
      <PageHeader
        actions={
          <button className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-[13px] font-bold text-cream" type="button">
            <CalendarPlus className="h-4 w-4" /> Schedule viewing
          </button>
        }
        description="Every viewing on your calendar with client, route and mode. Confirm, reschedule or start a virtual tour from here."
        portal="agent"
        title="Viewings & Appointments"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={<CalendarDays className="h-5 w-5" />} label="Upcoming viewings" tone="gold" value={upcoming.length} />
        <Metric icon={<Clock className="h-5 w-5" />} label="Confirmed" tone="green" value={agentViewings.filter((v) => v.status === "Confirmed").length} />
        <Metric icon={<Video className="h-5 w-5" />} label="Virtual tours" tone="gold" value={virtual.length} />
        <Metric icon={<MapPin className="h-5 w-5" />} label="Completed this week" value="5" />
      </div>

      <Panel className="mt-5" bodyClassName="p-0" title={`Schedule (${agentViewings.length})`}>
        <ul className="divide-y divide-line">
          {agentViewings.map((viewing) => (
            <li className="flex flex-wrap items-center gap-4 p-4" key={viewing.id}>
              <div className="w-[92px] shrink-0 rounded-xl bg-brandsoft px-3 py-2 text-center">
                <p className="text-[10.5px] font-bold uppercase tracking-wide text-primary">{viewing.date.split(",")[0]}</p>
                <p className="font-display text-[17px] font-extrabold leading-tight text-foreground">{viewing.date.split(" ")[1]}</p>
                <p className="text-[10.5px] text-muted">{viewing.time}</p>
              </div>
              <div className="min-w-[200px] flex-1">
                <p className="text-[13px] font-bold">{viewing.property}</p>
                <p className="text-[11.5px] text-muted">Client: {viewing.client} · Ref {viewing.id}</p>
                <p className="mt-1 inline-flex items-center gap-1.5 text-[11.5px] text-muted">
                  {viewing.mode === "Virtual tour" ? <Video className="h-3.5 w-3.5" /> : <MapPin className="h-3.5 w-3.5" />}
                  {viewing.mode}
                </p>
              </div>
              <Pill tone={statusTone[viewing.status as keyof typeof statusTone]}>{viewing.status}</Pill>
              <div className="flex gap-2">
                {viewing.mode === "Virtual tour" && (
                  <Link className="inline-flex h-9 items-center rounded-lg bg-primary px-3 text-[12px] font-bold text-cream" href="/agent/messages">
                    Start tour
                  </Link>
                )}
                <Link className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-[12px] font-semibold hover:border-primary/40" href="/agent/dispatch">
                  Check in
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </Panel>
    </PortalShell>
  )
}
