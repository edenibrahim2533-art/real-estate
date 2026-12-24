import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Check, Clock, MessageSquare, Wrench } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Panel, Pill } from "@/components/ee/ui"
import { tenantRequests } from "@/lib/tenant-data"

export const metadata: Metadata = {
  title: "Maintenance Request Details | EthioEstate Tenant Portal",
  description: "Follow the status and technician timeline for one maintenance request.",
}

export function generateStaticParams() {
  return tenantRequests.map((request) => ({ id: request.id }))
}

const toneByStatus = { "In Progress": "gold", Resolved: "green", Closed: "grey", Acknowledged: "gold" } as const

export default async function TenantMaintenanceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  let request = tenantRequests.find((item) => item.id.toLowerCase() === decodeURIComponent(id).toLowerCase())
  if (!request && decodeURIComponent(id).toLowerCase() === "mr-2045") request = tenantRequests[0]
  if (!request) notFound()

  return (
    <PortalShell portal="tenant">
      <PageHeader
        actions={
          <Link className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-[13px] font-bold text-cream" href="/tenant/messages">
            <MessageSquare className="h-4 w-4" /> Message landlord
          </Link>
        }
        description={`${request.code} · ${request.unit} · Submitted ${request.submitted}`}
        portal="tenant"
        title={request.title}
        trail={[{ label: request.code }]}
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Panel
          action={<Pill tone={toneByStatus[request.status]}>{request.status}</Pill>}
          icon={<Wrench className="h-4 w-4 text-primary" />}
          title="Request Details"
        >
          <div className="flex flex-wrap gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt={`${request.title} in ${request.unit}`} className="h-32 w-44 rounded-xl object-cover" src={request.image} />
            <div className="min-w-[200px] flex-1">
              <p className="text-[13px] font-semibold">{request.unit}</p>
              <p className="mt-1.5 text-[12.5px] leading-6 text-foreground/80">{request.description}</p>
              <p className="mt-2 text-[11.5px] text-muted">Assigned: {request.assignee}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Pill tone={request.priority === "High" ? "red" : request.priority === "Medium" ? "gold" : "grey"}>{request.priority} priority</Pill>
                <Pill tone="grey">Ref {request.code}</Pill>
              </div>
            </div>
          </div>

          {request.status === "In Progress" ? (
            <div className="mt-4 flex flex-wrap gap-2">
              <button className="inline-flex h-10 items-center rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream" type="button">
                Confirm resolved
              </button>
              <Link className="inline-flex h-10 items-center gap-2 rounded-xl border border-line px-4 text-[12.5px] font-semibold" href="/tenant/messages">
                <MessageSquare className="h-4 w-4" /> Message landlord
              </Link>
            </div>
          ) : (
            <p className="mt-4 rounded-xl bg-brandsoft px-3 py-2.5 text-[12px] text-foreground/80">
              {request.status === "Resolved" ? "This request is resolved and waiting for your feedback." : "This request has been closed."}
            </p>
          )}
        </Panel>

        <Panel icon={<Clock className="h-4 w-4 text-primary" />} title="Progress Timeline">
          <ol className="space-y-4">
            {request.timeline.map((step) => (
              <li className="flex items-start gap-3" key={step.label}>
                <span
                  className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full ${
                    step.state === "done" ? "bg-ok text-white" : step.state === "active" ? "bg-goldsoft text-golddeep ring-2 ring-gold" : "bg-surface text-muted ring-1 ring-line"
                  }`}
                >
                  {step.state === "done" ? <Check className="h-3.5 w-3.5" /> : <Wrench className="h-3.5 w-3.5" />}
                </span>
                <div>
                  <p className="text-[12.5px] font-bold">{step.label}</p>
                  <p className="text-[11.5px] text-muted">{step.time}</p>
                </div>
              </li>
            ))}
          </ol>
          <Link className="mt-5 inline-flex text-[12px] font-semibold text-primary" href="/tenant/maintenance">
            ← Back to all requests
          </Link>
        </Panel>
      </div>
    </PortalShell>
  )
}
