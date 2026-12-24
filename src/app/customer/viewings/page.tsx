import type { Metadata } from "next"
import Link from "next/link"
import { CalendarDays, Clock, MapPin, Video } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Avatar, Metric, Panel, Pill } from "@/components/ee/ui"
import { customerViewings } from "@/lib/customer-data"

export const metadata: Metadata = {
  title: "Viewings & Appointments | EthioEstate Customer Portal",
  description: "Manage upcoming property viewings, reschedule visits and join virtual tours.",
}

export default function CustomerViewingsPage() {
  return (
    <PortalShell portal="customer">
      <PageHeader
        description="Your viewing calendar with agent details and tour mode. Reschedule up to 12 hours before, or join a virtual tour from Messages."
        portal="customer"
        title="Viewings & Appointments"
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <Metric icon={<CalendarDays className="h-5 w-5" />} label="Upcoming viewings" tone="gold" value={customerViewings.length} />
        <Metric icon={<Video className="h-5 w-5" />} label="Virtual tours" tone="green" value={customerViewings.filter((v) => v.mode === "Virtual tour").length} />
        <Metric label="Completed viewings" value="4" />
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        {customerViewings.map((viewing) => (
          <Panel key={viewing.id} title={viewing.title} icon={<CalendarDays className="h-4 w-4 text-primary" />} action={<Pill tone={viewing.status === "Confirmed" ? "green" : "gold"}>{viewing.status}</Pill>}>
            <p className="flex items-center gap-1.5 text-[12.5px] text-muted">
              <MapPin className="h-3.5 w-3.5" /> {viewing.location}
            </p>
            <ul className="mt-3 space-y-1.5 text-[12.5px] text-foreground/80">
              <li className="flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5 text-muted" /> {viewing.date}</li>
              <li className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-muted" /> {viewing.time}</li>
              <li className="flex items-center gap-1.5">
                {viewing.mode === "Virtual tour" ? <Video className="h-3.5 w-3.5 text-muted" /> : <MapPin className="h-3.5 w-3.5 text-muted" />}
                {viewing.mode}
              </li>
            </ul>
            <div className="mt-3 flex items-center gap-2">
              <Avatar alt={viewing.agent} size={32} src={viewing.agentAvatar} ring={false} />
              <span>
                <span className="block text-[12px] font-bold">{viewing.agent}</span>
                <span className="block text-[10.5px] text-ok">Verified agent · Ref {viewing.id}</span>
              </span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {viewing.mode === "Virtual tour" ? (
                <Link className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary text-[12px] font-bold text-cream" href="/customer/cotour">
                  <Video className="h-4 w-4" /> Join video tour
                </Link>
              ) : (
                <Link className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary text-[12px] font-bold text-cream" href="/customer/cotour">
                  <Video className="h-4 w-4" /> Upgrade to video tour
                </Link>
              )}
              <Link className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-line text-[12px] font-semibold" href="/messages">
                Reschedule
              </Link>
            </div>
          </Panel>
        ))}
      </div>
    </PortalShell>
  )
}
