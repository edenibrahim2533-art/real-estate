import type { Metadata } from "next"
import Link from "next/link"
import { Flag } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Metric, Panel, Pill } from "@/components/ee/ui"
import { etb } from "@/lib/ee-data"
import { adminFunnel, adminLeads } from "@/lib/admin-data"

export const metadata: Metadata = {
  title: "Leads & CRM | EthioEstate Administration",
  description: "Platform-wide lead pipeline, conversion funnel and agent response performance.",
}

export default function AdminLeadsPage() {
  return (
    <PortalShell portal="admin">
      <PageHeader
        description="The full marketplace lead funnel, from first inquiry to signed contract, with the agent handling each lead."
        portal="admin"
        title="Leads & CRM"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={<Flag className="h-5 w-5" />} label="Total leads" value="3,946" hint="+18.2%" />
        <Metric label="Conversion rate" tone="green" value="6.8%" hint="▲ +1.9 pp" />
        <Metric label="Avg. response time" tone="gold" value="14 min" />
        <Metric label="Contracted (Won)" value="87" />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
        <Panel icon={<Flag className="h-4 w-4 text-primary" />} title="Lead Pipeline">
          <ul className="space-y-2">
            {adminFunnel.map((step) => (
              <li key={step.label}>
                <div
                  className="flex items-center justify-between rounded-lg px-3 py-1.5 text-[12px] font-semibold"
                  style={{ width: `${step.width}%`, background: "#e7f1ea", color: "#14523c" }}
                >
                  <span>{step.label}</span>
                  <span>{step.value.toLocaleString("en-US")}</span>
                </div>
              </li>
            ))}
          </ul>
          <Link className="mt-4 inline-flex h-10 w-full items-center justify-center rounded-xl bg-primary text-[12.5px] font-bold text-cream" href="/admin/agencies">
            Review agency lead routing
          </Link>
        </Panel>

        <Panel bodyClassName="p-0" title={`Recent Leads (${adminLeads.length})`}>
          <ul className="divide-y divide-line">
            {adminLeads.map((lead) => (
              <li className="flex flex-wrap items-center gap-3 p-4 text-[12.5px]" key={lead.id}>
                <div className="min-w-[190px] flex-1">
                  <p className="font-bold">{lead.client}</p>
                  <p className="text-[11.5px] text-muted">{lead.id} · {lead.property}</p>
                  <p className="text-[11.5px] text-muted">Agent: {lead.agent} · Updated {lead.updated}</p>
                </div>
                <span className="font-bold">{etb(lead.value)}</span>
                <Pill tone={lead.tone}>{lead.stage}</Pill>
                <button className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-[12px] font-semibold hover:border-primary/40" type="button">
                  Open lead
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </PortalShell>
  )
}
