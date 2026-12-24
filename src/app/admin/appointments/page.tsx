import type { Metadata } from "next"
import { CalendarDays, Clock, Video } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Metric, Panel, Pill } from "@/components/ee/ui"
import { adminAppointments } from "@/lib/admin-data"

export const metadata: Metadata = {
  title: "Appointments & Viewings | EthioEstate Administration",
  description: "Monitor scheduled property viewings across the platform and resolve scheduling issues.",
}

const tone = { Confirmed: "green", Pending: "gold", Completed: "grey", Cancelled: "red" } as const

export default function AdminAppointmentsPage() {
  return (
    <PortalShell portal="admin">
      <PageHeader
        description="Every viewing booked through EthioEstate, with the client, assigned agent and tour mode. Support can reschedule or reassign from here."
        portal="admin"
        title="Appointments & Viewings"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={<CalendarDays className="h-5 w-5" />} label="Upcoming viewings" tone="gold" value={adminAppointments.filter((a) => a.status !== "Completed").length} />
        <Metric label="Confirmed" tone="green" value={adminAppointments.filter((a) => a.status === "Confirmed").length} />
        <Metric icon={<Video className="h-5 w-5" />} label="Virtual tours" value={adminAppointments.filter((a) => a.mode === "Virtual tour").length} />
        <Metric label="Completed (30 days)" value="318" />
      </div>

      <Panel className="mt-5" bodyClassName="p-0" title={`Viewings (${adminAppointments.length})`}>
        <ul className="divide-y divide-line">
          {adminAppointments.map((appointment) => (
            <li className="flex flex-wrap items-center gap-4 p-4 text-[12.5px]" key={appointment.id}>
              <div className="w-[86px] shrink-0 rounded-xl bg-brandsoft px-2 py-2 text-center">
                <p className="text-[10.5px] font-bold text-primary">{appointment.date.split(",")[1]?.trim() ?? appointment.date}</p>
                <p className="inline-flex items-center gap-1 text-[10.5px] text-muted"><Clock className="h-3 w-3" /> {appointment.time}</p>
              </div>
              <div className="min-w-[200px] flex-1">
                <p className="font-bold">{appointment.property}</p>
                <p className="text-[11.5px] text-muted">Client: {appointment.client} · Agent: {appointment.agent}</p>
                <p className="text-[11.5px] text-muted">{appointment.id} · {appointment.mode}</p>
              </div>
              <Pill tone={tone[appointment.status as keyof typeof tone]}>{appointment.status}</Pill>
              <button className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-[12px] font-semibold hover:border-primary/40" type="button">
                Reschedule
              </button>
            </li>
          ))}
        </ul>
      </Panel>
    </PortalShell>
  )
}
