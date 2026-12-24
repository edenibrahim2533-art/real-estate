import type { Metadata } from "next"
import Link from "next/link"
import { Phone, Users } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Metric, Panel, Pill } from "@/components/ee/ui"
import { customerLeads } from "@/lib/customer-data"

export const metadata: Metadata = {
  title: "My Leads | EthioEstate Customer Portal",
  description: "Track your property inquiries, the agent handling each one and the next follow-up.",
}

export default function CustomerLeadsPage() {
  const active = customerLeads.filter((lead) => lead.status !== "New")

  return (
    <PortalShell portal="customer">
      <PageHeader
        description="Every property you have asked about, who is handling it and the next step. Agents follow up in-app so you always have a record."
        portal="customer"
        title="My Leads"
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <Metric icon={<Users className="h-5 w-5" />} label="Active leads" value={active.length} />
        <Metric label="Viewing booked" tone="green" value={customerLeads.filter((lead) => lead.status === "Viewing booked").length} />
        <Metric label="Total inquiries" tone="gold" value={customerLeads.length} />
      </div>

      <Panel className="mt-5" bodyClassName="p-0" title={`Leads (${customerLeads.length})`}>
        <ul className="divide-y divide-line">
          {customerLeads.map((lead) => (
            <li className="flex flex-wrap items-center gap-4 p-4 text-[12.5px]" key={lead.id}>
              <div className="min-w-[200px] flex-1">
                <p className="font-bold">{lead.id} – {lead.property}</p>
                <p className="text-[11.5px] text-muted">Agent: {lead.agent} · Budget ETB {lead.budget.toLocaleString("en-US")}</p>
                <p className="text-[11.5px] text-muted">Next follow-up: {lead.next}</p>
              </div>
              <Pill tone={lead.tone}>{lead.status}</Pill>
              <a
                aria-label={`Call agent for ${lead.id}`}
                className="grid h-9 w-9 place-items-center rounded-full border border-line text-primary"
                href="tel:+251900000000"
              >
                <Phone className="h-4 w-4" />
              </a>
              <Link className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-[12px] font-semibold hover:border-primary/40" href="/messages">
                Message
              </Link>
            </li>
          ))}
        </ul>
      </Panel>
    </PortalShell>
  )
}
