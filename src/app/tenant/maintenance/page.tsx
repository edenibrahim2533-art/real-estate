import type { Metadata } from "next"
import Link from "next/link"
import { Plus, Wrench } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Metric, Panel, Pill } from "@/components/ee/ui"
import { tenantRequests } from "@/lib/tenant-data"

export const metadata: Metadata = {
  title: "Maintenance Requests | EthioEstate Tenant Portal",
  description: "Raise repair requests, track technician visits and confirm when an issue is resolved.",
}

const toneByStatus = { "In Progress": "gold", Resolved: "green", Closed: "grey", Acknowledged: "gold" } as const

export default function TenantMaintenancePage() {
  return (
    <PortalShell portal="tenant">
      <PageHeader
        actions={
          <Link className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-[13px] font-bold text-cream" href="/tenant/maintenance/new">
            <Plus className="h-4 w-4" /> New request
          </Link>
        }
        description="Report a repair with photos, follow the technician's progress and confirm when the job is done."
        portal="tenant"
        title="Maintenance Requests"
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <Metric icon={<Wrench className="h-5 w-5" />} label="Open requests" tone="gold" value={tenantRequests.filter((r) => r.status === "In Progress").length} />
        <Metric label="Resolved" tone="green" value={tenantRequests.filter((r) => r.status === "Resolved").length} />
        <Metric label="Closed" value={tenantRequests.filter((r) => r.status === "Closed").length} />
      </div>

      <Panel className="mt-5" bodyClassName="p-0" title={`Requests (${tenantRequests.length})`}>
        <ul className="divide-y divide-line">
          {tenantRequests.map((request) => (
            <li className="flex flex-wrap items-center gap-4 p-4" key={request.id}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt="" className="h-14 w-14 rounded-xl object-cover" src={request.image} />
              <div className="min-w-[200px] flex-1">
                <p className="text-[13px] font-bold">{request.title}</p>
                <p className="text-[11.5px] text-muted">{request.code} · {request.unit}</p>
                <p className="text-[11.5px] text-muted">Submitted {request.submitted}</p>
                <p className="text-[11.5px] text-muted">{request.assignee}</p>
              </div>
              <Pill tone={request.priority === "High" ? "red" : request.priority === "Medium" ? "gold" : "grey"}>{request.priority}</Pill>
              <Pill tone={toneByStatus[request.status]}>{request.status}</Pill>
              <Link
                className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-[12px] font-semibold hover:border-primary/40"
                href={`/tenant/maintenance/${request.id}`}
              >
                Open request
              </Link>
            </li>
          ))}
        </ul>
      </Panel>
    </PortalShell>
  )
}
