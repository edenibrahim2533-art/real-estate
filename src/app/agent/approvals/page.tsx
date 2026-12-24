import type { Metadata } from "next"
import Link from "next/link"
import { Check, CheckCircle2, X } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Metric, Panel, Pill } from "@/components/ee/ui"
import { agentOwnerApprovals } from "@/lib/agent-data"

export const metadata: Metadata = {
  title: "Owner Approvals | EthioEstate Agent Workspace",
  description: "Track listings waiting on owner approval before they can be marketed or published.",
}

export default function AgentApprovalsPage() {
  return (
    <PortalShell portal="agent">
      <PageHeader
        description="Listings an agent has prepared on behalf of an owner. Nothing goes live until the owner confirms the listing and the terms."
        portal="agent"
        title="Owner Approvals"
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <Metric icon={<CheckCircle2 className="h-5 w-5" />} label="Waiting on owners" tone="gold" value={agentOwnerApprovals.length} />
        <Metric label="Approved this week" tone="green" value="9" />
        <Metric label="Avg. owner response" value="6 hours" />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        {agentOwnerApprovals.map((item) => (
          <Panel
            action={<Pill tone={item.tags[1] === "Pending" ? "gold" : "green"}>{item.tags[1]}</Pill>}
            icon={<CheckCircle2 className="h-4 w-4 text-primary" />}
            key={item.title}
            title={item.title}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt={item.title} className="h-40 w-full rounded-xl object-cover" src={item.image} />
            <p className="mt-3 text-[12.5px] text-muted">Prepared by {item.applicant}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {item.tags.map((tag) => (
                <Pill key={tag} tone={tag === "Owner Approval" || tag === "Pending" ? "gold" : "green"}>{tag}</Pill>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-primary text-[12px] font-bold text-cream" type="button">
                <Check className="h-3.5 w-3.5" /> Send reminder
              </button>
              <button className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-danger/30 text-[12px] font-semibold text-danger" type="button">
                <X className="h-3.5 w-3.5" /> Withdraw
              </button>
            </div>
          </Panel>
        ))}
      </div>

      <p className="mt-5 text-[12px] text-muted">
        An owner can also approve or decline from their own workspace — see the{" "}
        <Link className="font-semibold text-primary underline" href="/owner/approvals">owner approvals queue</Link>.
      </p>
    </PortalShell>
  )
}
