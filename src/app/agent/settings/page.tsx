import type { Metadata } from "next"
import Link from "next/link"
import { BadgeCheck, ShieldCheck } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { SettingsPanel } from "@/components/ee/settings-panel"
import { Card, Panel, Pill } from "@/components/ee/ui"

export const metadata: Metadata = {
  title: "Agent Settings | EthioEstate Agent Workspace",
  description: "Manage your agent profile, licence details, preferences and notifications.",
}

const profile = [
  { label: "Agent name", value: "Abebe Tesfaye" },
  { label: "Licence", value: "RE-AG-2291 · Addis Ababa" },
  { label: "Agency", value: "Independent · SuperAgent" },
  { label: "Service areas", value: "Bole · CMC · Ayat · Gerji" },
]

export default function AgentSettingsPage() {
  return (
    <PortalShell portal="agent">
      <PageHeader
        description="Profile, licence, notification and security preferences for your agent workspace."
        portal="agent"
        title="Agent Settings"
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <Panel icon={<BadgeCheck className="h-4 w-4 text-primary" />} title="Agent Profile">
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
            <Pill tone="gold">SuperAgent</Pill>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link className="inline-flex h-10 items-center rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream" href="/agent/subscription">
              Subscription &amp; boosts
            </Link>
            <Link className="inline-flex h-10 items-center gap-2 rounded-xl border border-line px-4 text-[12.5px] font-semibold" href="/agent/applications">
              <ShieldCheck className="h-4 w-4" /> Applications
            </Link>
          </div>
        </Panel>
        <SettingsPanel portalName="Agent Workspace" />
      </div>

      <Card className="mt-5 flex flex-wrap items-center gap-3 p-4 text-[12.5px] text-foreground/80">
        <ShieldCheck className="h-5 w-5 shrink-0 text-primary" />
        <p className="min-w-0 flex-1">
          Licence changes are reviewed by EthioEstate compliance before they replace your public profile.
        </p>
        <Link className="inline-flex h-10 items-center rounded-xl border border-line px-4 font-semibold" href="/agent/reports">
          Open reports
        </Link>
      </Card>
    </PortalShell>
  )
}
