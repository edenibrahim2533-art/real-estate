import type { Metadata } from "next"
import { AlertTriangle, Wrench } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Metric, Panel, Pill } from "@/components/ee/ui"
import { adminMaintenanceTickets } from "@/lib/admin-data"

export const metadata: Metadata = {
  title: "Maintenance Requests | EthioEstate Administration",
  description: "Monitor tenant repair tickets, technician assignments and resolution times.",
}

export default function AdminMaintenancePage() {
  return (
    <PortalShell portal="admin">
      <PageHeader
        description="Tenant repair tickets from rented properties. Support coordinates technicians and keeps landlords informed on high-priority issues."
        portal="admin"
        title="Maintenance Requests"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={<Wrench className="h-5 w-5" />} label="Open tickets" tone="gold" value={adminMaintenanceTickets.filter((t) => t.status !== "Resolved").length} />
        <Metric icon={<AlertTriangle className="h-5 w-5" />} label="High priority" tone="red" value={adminMaintenanceTickets.filter((t) => t.priority === "High").length} />
        <Metric label="Resolved (30 days)" tone="green" value="64" />
        <Metric label="Avg. resolution" value="1.8 days" />
      </div>

      <Panel className="mt-5" bodyClassName="p-0" title={`Tickets (${adminMaintenanceTickets.length})`}>
        <ul className="divide-y divide-line">
          {adminMaintenanceTickets.map((ticket) => (
            <li className="flex flex-wrap items-center gap-4 p-4 text-[12.5px]" key={ticket.id}>
              <div className="min-w-[200px] flex-1">
                <p className="font-bold">{ticket.id} · {ticket.issue}</p>
                <p className="text-[11.5px] text-muted">{ticket.unit} · Tenant: {ticket.tenant}</p>
                <p className="text-[11.5px] text-muted">Assigned to {ticket.assignee} · Updated {ticket.updated}</p>
              </div>
              <Pill tone={ticket.tone}>{ticket.priority}</Pill>
              <Pill tone={ticket.status === "Resolved" ? "green" : ticket.status === "Assigned" ? "blue" : "gold"}>{ticket.status}</Pill>
              <button className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-[12px] font-semibold hover:border-primary/40" type="button">
                {ticket.status === "Resolved" ? "View report" : "Manage ticket"}
              </button>
            </li>
          ))}
        </ul>
      </Panel>
    </PortalShell>
  )
}
