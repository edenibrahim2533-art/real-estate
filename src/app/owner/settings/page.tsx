import type { Metadata } from "next"
import Link from "next/link"
import { Building2, ShieldCheck } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { SettingsPanel } from "@/components/ee/settings-panel"
import { Card, Panel, Pill } from "@/components/ee/ui"

export const metadata: Metadata = {
  title: "Owner Settings | EthioEstate Owner Portal",
  description: "Manage your owner profile, preferences and notification settings.",
}

const profile = [
  { label: "Account name", value: "Abebe Kebede" },
  { label: "Owner type", value: "Individual owner" },
  { label: "Phone", value: "+251 911 234 567" },
  { label: "Email", value: "abebe.kebede@ethioestate.et" },
]

export default function OwnerSettingsPage() {
  return (
    <PortalShell portal="owner">
      <PageHeader
        description="Profile, language, currency, notification and security preferences for your owner workspace."
        portal="owner"
        title="Owner Settings"
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <Panel icon={<Building2 className="h-4 w-4 text-primary" />} title="Owner Profile">
          <dl className="space-y-2.5 text-[12.5px]">
            {profile.map((row) => (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface/60 px-3 py-2" key={row.label}>
                <dt className="text-muted">{row.label}</dt>
                <dd className="text-right font-semibold text-foreground">{row.value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Pill tone="green">KYC Verified</Pill>
            <Pill tone="gold">Verified Owner</Pill>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream" href="/owner/properties">
              Manage properties
            </Link>
            <Link className="inline-flex h-10 items-center gap-2 rounded-xl border border-line px-4 text-[12.5px] font-semibold" href="/owner/security">
              <ShieldCheck className="h-4 w-4" /> Security
            </Link>
          </div>
        </Panel>
        <SettingsPanel portalName="Property Owner" />
      </div>

      <Card className="mt-5 flex flex-wrap items-center gap-3 p-4 text-[12.5px] text-foreground/80">
        <ShieldCheck className="h-5 w-5 shrink-0 text-primary" />
        <p className="min-w-0 flex-1">
          Want to deactivate your owner account? Contact EthioEstate support from Messages so active leases and pending
          payouts are settled first.
        </p>
        <Link className="inline-flex h-10 items-center rounded-xl border border-line px-4 font-semibold" href="/owner/messages">
          Open messages
        </Link>
      </Card>
    </PortalShell>
  )
}
