import type { Metadata } from "next"
import Link from "next/link"
import { FileText, MessageSquare, ShieldCheck } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { SettingsPanel } from "@/components/ee/settings-panel"
import { Card, Panel, Pill } from "@/components/ee/ui"

export const metadata: Metadata = {
  title: "Tenant Settings | EthioEstate Tenant Portal",
  description: "Manage your tenant profile, contact details and notification preferences.",
}

const profile = [
  { label: "Tenant name", value: "Selam Bekele" },
  { label: "Unit", value: "Bole Apartment – Unit 302" },
  { label: "Lease", value: "L-1043 · Jun 01, 2026 – May 31, 2027" },
  { label: "Phone", value: "+251 913 555 018" },
  { label: "Email", value: "selam.bekele@ethioestate.et" },
]

export default function TenantSettingsPage() {
  return (
    <PortalShell portal="tenant">
      <PageHeader
        description="Profile, contact details and notification preferences for your tenancy."
        portal="tenant"
        title="Tenant Settings"
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <Panel icon={<FileText className="h-4 w-4 text-primary" />} title="Tenant Profile">
          <dl className="space-y-2.5 text-[12.5px]">
            {profile.map((row) => (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface/60 px-3 py-2" key={row.label}>
                <dt className="text-muted">{row.label}</dt>
                <dd className="text-right font-semibold text-foreground">{row.value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-3 flex flex-wrap gap-2">
            <Pill tone="green">KYC Verified</Pill>
            <Pill tone="gold">Active Lease</Pill>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream" href="/tenant/lease">
              <FileText className="h-4 w-4" /> View lease
            </Link>
            <Link className="inline-flex h-10 items-center gap-2 rounded-xl border border-line px-4 text-[12.5px] font-semibold" href="/tenant/messages">
              <MessageSquare className="h-4 w-4" /> Message landlord
            </Link>
          </div>
        </Panel>
        <SettingsPanel portalName="Tenant Portal" />
      </div>

      <Card className="mt-5 flex flex-wrap items-center gap-3 p-4 text-[12.5px] text-foreground/80">
        <ShieldCheck className="h-5 w-5 shrink-0 text-primary" />
        <p className="min-w-0 flex-1">
          Moving out or ending a tenancy? Serve notice through Messages so your deposit inspection is scheduled in time.
        </p>
        <Link className="inline-flex h-10 items-center rounded-xl border border-line px-4 font-semibold" href="/tenant/payments">
          Payments
        </Link>
      </Card>
    </PortalShell>
  )
}
