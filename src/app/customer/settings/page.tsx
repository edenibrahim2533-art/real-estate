import type { Metadata } from "next"
import Link from "next/link"
import { Heart, ShieldCheck, Star, Wallet } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { SettingsPanel } from "@/components/ee/settings-panel"
import { Card, Panel, Pill } from "@/components/ee/ui"

export const metadata: Metadata = {
  title: "Account Settings | EthioEstate Customer Portal",
  description: "Manage your customer profile, preferences, notifications and security.",
}

const profile = [
  { label: "Full name", value: "Daniel Bekele" },
  { label: "Account type", value: "Buyer & tenant" },
  { label: "Phone", value: "+251 912 345 678" },
  { label: "Email", value: "daniel.bekele@ethioestate.et" },
  { label: "Member since", value: "March 2026" },
]

export default function CustomerSettingsPage() {
  return (
    <PortalShell portal="customer">
      <PageHeader
        description="Profile, language, currency, notification and security preferences for your customer account."
        portal="customer"
        title="Account Settings"
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <Panel icon={<Heart className="h-4 w-4 text-primary" />} title="Customer Profile">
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
            <Pill tone="gold">Verified Buyer</Pill>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream" href="/customer/favorites">
              <Heart className="h-4 w-4" /> Favorites
            </Link>
            <Link className="inline-flex h-10 items-center gap-2 rounded-xl border border-line px-4 text-[12.5px] font-semibold" href="/customer/transactions">
              <Wallet className="h-4 w-4" /> Transactions
            </Link>
            <Link className="inline-flex h-10 items-center gap-2 rounded-xl border border-line px-4 text-[12.5px] font-semibold" href="/customer/reviews">
              <Star className="h-4 w-4" /> Reviews
            </Link>
          </div>
        </Panel>
        <SettingsPanel portalName="Customer Account" />
      </div>

      <Card className="mt-5 flex flex-wrap items-center gap-3 p-4 text-[12.5px] text-foreground/80">
        <ShieldCheck className="h-5 w-5 shrink-0 text-primary" />
        <p className="min-w-0 flex-1">
          Need to close your account or export your data? Contact support from Messages and we respond within one business day.
        </p>
        <Link className="inline-flex h-10 items-center rounded-xl border border-line px-4 font-semibold" href="/messages">
          Open messages
        </Link>
      </Card>
    </PortalShell>
  )
}
