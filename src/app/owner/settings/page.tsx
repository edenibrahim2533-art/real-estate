import type { Metadata } from "next"
import Link from "next/link"
import { Building2, ShieldCheck } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { AccountProfilePanel } from "@/components/ee/account-profile-panel"
import { SettingsPanel } from "@/components/ee/settings-panel"
import { Card } from "@/components/ee/ui"

export const metadata: Metadata = {
  title: "Owner Settings | EthioEstate Owner Portal",
  description: "Manage your owner profile, preferences and notification settings.",
}

export default function OwnerSettingsPage() {
  return (
    <PortalShell portal="owner">
      <PageHeader
        description="Profile, language, currency, notification and security preferences for your owner workspace."
        portal="owner"
        title="Owner Settings"
      />

      <AccountProfilePanel />

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <Card className="p-4">
          <h2 className="font-display text-[15px] font-bold">Owner tools</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link className="inline-flex h-10 items-center gap-2 rounded-xl border border-line px-4 text-[12.5px] font-semibold" href="/owner/properties">
              <Building2 className="h-4 w-4" /> Manage properties
            </Link>
            <Link className="inline-flex h-10 items-center gap-2 rounded-xl border border-line px-4 text-[12.5px] font-semibold" href="/owner/security">
              <ShieldCheck className="h-4 w-4" /> Security
            </Link>
          </div>
        </Card>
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
