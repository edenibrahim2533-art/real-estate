import type { Metadata } from "next"
import Link from "next/link"
import { Building2, Eye, ShieldCheck } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { SettingsPanel } from "@/components/ee/settings-panel"
import { Card, Panel, Pill } from "@/components/ee/ui"

export const metadata: Metadata = {
  title: "Agency Settings | EthioEstate Agency Workspace",
  description: "Manage the public agency profile, contact details and workspace preferences.",
}

const profile = [
  { label: "Agency name", value: "Abyssinia Realty" },
  { label: "Registration", value: "AA-BUS-4412" },
  { label: "Primary contact", value: "Tigist Bekele" },
  { label: "Service areas", value: "Bole · Ayat · CMC · Kazanchis" },
  { label: "Public profile", value: "/agencies/abyssinia-realty" },
]

export default function AgencySettingsPage() {
  return (
    <PortalShell portal="agency">
      <PageHeader
        description="Public profile, verified contact details and notification preferences for your agency workspace."
        portal="agency"
        title="Agency Settings"
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <Panel icon={<Building2 className="h-4 w-4 text-primary" />} title="Agency Profile">
          <dl className="space-y-2.5 text-[12.5px]">
            {profile.map((row) => (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface/60 px-3 py-2" key={row.label}>
                <dt className="text-muted">{row.label}</dt>
                <dd className="text-right font-semibold text-foreground">{row.value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-3 flex flex-wrap gap-2">
            <Pill tone="green">Verified Agency</Pill>
            <Pill tone="gold">SuperAgent</Pill>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream" href="/agencies/abyssinia-realty">
              <Eye className="h-4 w-4" /> View public profile
            </Link>
            <Link className="inline-flex h-10 items-center gap-2 rounded-xl border border-line px-4 text-[12.5px] font-semibold" href="/agency/agents">
              <ShieldCheck className="h-4 w-4" /> Team roles
            </Link>
          </div>
        </Panel>
        <SettingsPanel portalName="Agency Account" />
      </div>

      <Card className="mt-5 flex flex-wrap items-center gap-3 p-4 text-[12.5px] text-foreground/80">
        <ShieldCheck className="h-5 w-5 shrink-0 text-primary" />
        <p className="min-w-0 flex-1">
          Changes to the agency name, registration number or public contact details are reviewed by EthioEstate before they appear on the marketplace.
        </p>
        <Link className="inline-flex h-10 items-center rounded-xl border border-line px-4 font-semibold" href="/agency/plans">
          Billing &amp; plans
        </Link>
      </Card>
    </PortalShell>
  )
}
