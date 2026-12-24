import type { Metadata } from "next"
import { Check, ShieldCheck, UserRound, X } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Avatar, Metric, Panel, Pill } from "@/components/ee/ui"
import { agentApplications } from "@/lib/agent-data"

export const metadata: Metadata = {
  title: "Agent Applications | EthioEstate Agent Workspace",
  description: "Review and approve independent agent applications before they can list on EthioEstate.",
}

export default function AgentApplicationsPage() {
  return (
    <PortalShell portal="agent">
      <PageHeader
        description="Verify identity and licensing before approving a new independent or freelance agent into your network."
        portal="agent"
        title="Agent Applications"
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <Metric icon={<UserRound className="h-5 w-5" />} label="Applications in queue" tone="gold" value={agentApplications.length} />
        <Metric icon={<ShieldCheck className="h-5 w-5" />} label="KYC verified" tone="green" value="102" />
        <Metric label="Total agents" value="128" hint="+12% vs last 30 days" />
      </div>

      <Panel className="mt-5" bodyClassName="p-0" title={`Applications (${agentApplications.length})`}>
        <ul className="divide-y divide-line">
          {agentApplications.map((applicant) => (
            <li className="flex flex-wrap items-center gap-4 p-4" key={applicant.name}>
              <Avatar alt={applicant.name} size={48} src={applicant.avatar} ring={false} />
              <div className="min-w-[200px] flex-1">
                <p className="text-[13.5px] font-bold">{applicant.name}</p>
                <p className="text-[11.5px] text-muted">{applicant.role} · {applicant.applied}</p>
                <p className="mt-1 text-[11.5px] text-muted">KYC documents, licence and references attached.</p>
              </div>
              <Pill tone={applicant.status === "Pending Review" ? "gold" : "green"}>{applicant.status}</Pill>
              <div className="flex gap-2">
                <button className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-[12px] font-bold text-cream" type="button">
                  <Check className="h-3.5 w-3.5" /> Approve
                </button>
                <button className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-danger/30 px-3 text-[12px] font-semibold text-danger" type="button">
                  <X className="h-3.5 w-3.5" /> Reject
                </button>
              </div>
            </li>
          ))}
        </ul>
      </Panel>
    </PortalShell>
  )
}
