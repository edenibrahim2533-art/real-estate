import type { Metadata } from "next"
import Link from "next/link"
import { BadgeCheck, ShieldCheck } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { AccountProfilePanel } from "@/components/ee/account-profile-panel"
import { SettingsPanel } from "@/components/ee/settings-panel"
import { Card } from "@/components/ee/ui"

export const metadata: Metadata = {
  title: "Agent Settings | EthioEstate Agent Workspace",
  description: "Manage your agent profile, licence details, preferences and notifications.",
}

export default function AgentSettingsPage() {
  return (
    <PortalShell portal="agent">
      <PageHeader
        description="Profile, licence, notification and security preferences for your agent workspace."
        portal="agent"
        title="Agent Settings"
      />

      <AccountProfilePanel />

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <Card className="p-4">
          <h2 className="font-display text-[15px] font-bold">Agent tools</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link className="inline-flex h-10 items-center gap-2 rounded-xl border border-line px-4 text-[12.5px] font-semibold" href="/agent/availability">
              <BadgeCheck className="h-4 w-4" /> Availability &amp; check-ins
            </Link>
            <Link className="inline-flex h-10 items-center gap-2 rounded-xl border border-line px-4 text-[12.5px] font-semibold" href="/agent/dispatch">
              <ShieldCheck className="h-4 w-4" /> Dispatch
            </Link>
            <Link className="inline-flex h-10 items-center gap-2 rounded-xl border border-line px-4 text-[12.5px] font-semibold" href="/agent/applications">
              <BadgeCheck className="h-4 w-4" /> Licence &amp; KYC
            </Link>
          </div>
        </Card>
        <SettingsPanel portalName="Agent Workspace" />
      </div>

      <Card className="mt-5 flex flex-wrap items-center gap-3 p-4 text-[12.5px] text-foreground/80">
        <ShieldCheck className="h-5 w-5 shrink-0 text-primary" />
        <p className="min-w-0 flex-1">
          Need to pause your agent account or update licence documents? Message the verification team from your workspace.
        </p>
        <Link className="inline-flex h-10 items-center rounded-xl border border-line px-4 font-semibold" href="/agent/messages">
          Open messages
        </Link>
      </Card>
    </PortalShell>
  )
}
