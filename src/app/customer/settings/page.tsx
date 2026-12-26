import type { Metadata } from "next"
import Link from "next/link"
import { Heart, ShieldCheck, Star, Wallet } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { AccountProfilePanel } from "@/components/ee/account-profile-panel"
import { SettingsPanel } from "@/components/ee/settings-panel"
import { Card } from "@/components/ee/ui"

export const metadata: Metadata = {
  title: "Account Settings | EthioEstate Customer Portal",
  description: "Manage your customer profile, preferences, notifications and security.",
}

const quickLinks = [
  { href: "/customer/favorites", label: "Favorites", icon: Heart },
  { href: "/customer/transactions", label: "Transactions", icon: Wallet },
  { href: "/customer/reviews", label: "Reviews", icon: Star },
]

export default function CustomerSettingsPage() {
  return (
    <PortalShell portal="customer">
      <PageHeader
        description="Profile, language, currency, notification and security preferences for your customer account."
        portal="customer"
        title="Account Settings"
      />

      <AccountProfilePanel />

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <Card className="p-4">
          <h2 className="font-display text-[15px] font-bold">Quick links</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {quickLinks.map((link) => (
              <Link
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-line px-4 text-[12.5px] font-semibold"
                href={link.href}
                key={link.href}
              >
                <link.icon className="h-4 w-4" /> {link.label}
              </Link>
            ))}
          </div>
        </Card>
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
