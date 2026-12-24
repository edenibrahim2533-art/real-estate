import type { Metadata } from "next"
import { Check, Eye, ShieldCheck, UserCheck, X } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Avatar, Metric, Panel, Pill } from "@/components/ee/ui"
import { adminKyc } from "@/lib/admin-data"

export const metadata: Metadata = {
  title: "Identity Verification & Approvals | EthioEstate Administration",
  description: "Review KYC submissions, agent licence applications and agency verifications.",
}

const tone = { Pending: "gold", Verified: "green", "Under review": "blue", Rejected: "red" } as const

export default function AdminApprovalsPage() {
  const pending = adminKyc.filter((row) => row.status !== "Verified")

  return (
    <PortalShell portal="admin">
      <PageHeader
        description="Verify identities, licences and business registrations before granting trust badges, listing rights or payout access."
        portal="admin"
        title="Identity Verification & Approvals"
      />

      <div className="grid gap-3 sm:grid-cols-4">
        <Metric icon={<UserCheck className="h-5 w-5" />} label="Pending review" tone="gold" value={pending.length} />
        <Metric icon={<ShieldCheck className="h-5 w-5" />} label="Verified this week" tone="green" value="31" />
        <Metric label="Avg. review time" value="6 hours" />
        <Metric label="Rejection rate" value="4.2%" />
      </div>

      <Panel className="mt-5" bodyClassName="p-0" title={`Verification Queue (${adminKyc.length})`}>
        <ul className="divide-y divide-line">
          {adminKyc.map((item) => (
            <li className="flex flex-wrap items-center gap-4 p-4" key={item.name}>
              <Avatar alt={item.name} size={44} src={item.avatar} ring={false} />
              <div className="min-w-[200px] flex-1">
                <p className="text-[13px] font-bold">{item.name}</p>
                <p className="text-[11.5px] text-muted">{item.role} · {item.doc} · {item.number}</p>
                <p className="text-[11.5px] text-muted">Submitted {item.submitted}</p>
              </div>
              <Pill tone={tone[item.status as keyof typeof tone]}>{item.status}</Pill>
              {item.status !== "Verified" ? (
                <div className="flex gap-2">
                  <button className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-[12px] font-bold text-cream" type="button">
                    <Check className="h-3.5 w-3.5" /> Verify
                  </button>
                  <button className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-danger/30 px-3 text-[12px] font-semibold text-danger" type="button">
                    <X className="h-3.5 w-3.5" /> Reject
                  </button>
                </div>
              ) : (
                <button className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-[12px] font-semibold" type="button">
                  <Eye className="h-3.5 w-3.5" /> View file
                </button>
              )}
            </li>
          ))}
        </ul>
      </Panel>

      <Panel className="mt-5" title="Also awaiting review">
        <ul className="grid gap-3 sm:grid-cols-2">
          <li className="rounded-xl border border-line bg-surface/60 p-4 text-[12.5px]">
            <p className="font-bold">2 agent licence applications</p>
            <p className="mt-0.5 text-muted">Hana Belay · Mulugeta Tesfaye. Licence documents uploaded, awaiting approval.</p>
          </li>
          <li className="rounded-xl border border-line bg-surface/60 p-4 text-[12.5px]">
            <p className="font-bold">1 agency verification</p>
            <p className="mt-0.5 text-muted">Nile Properties (Adama). Business licence and office address pending check.</p>
          </li>
        </ul>
      </Panel>
    </PortalShell>
  )
}
