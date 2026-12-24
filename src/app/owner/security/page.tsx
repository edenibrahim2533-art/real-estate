import type { Metadata } from "next"
import { Check, Database, KeyRound, Laptop, ShieldCheck } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Card, Panel, Pill } from "@/components/ee/ui"
import { ownerSecurityLog } from "@/lib/owner-data"

export const metadata: Metadata = {
  title: "Security & Backup | EthioEstate Owner Portal",
  description: "Monitor backups, two-factor authentication and recent account activity.",
}

const sessions = [
  { device: "Chrome · Windows", location: "Addis Ababa, ET", lastActive: "Now · this device", current: true },
  { device: "EthioEstate for iOS", location: "Addis Ababa, ET", lastActive: "Yesterday, 8:12 PM", current: false },
  { device: "Chrome · Android", location: "Bole, ET", lastActive: "Dec 19, 2026", current: false },
]

export default function OwnerSecurityPage() {
  return (
    <PortalShell portal="owner">
      <PageHeader
        description="Backups, two-factor authentication and login activity for your owner account and listings."
        portal="owner"
        title="Security & Backup"
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <Panel action={<Pill tone="green">Healthy</Pill>} icon={<Database className="h-4 w-4 text-primary" />} title="Backup & Protection">
          <ul className="space-y-3 text-[12.5px]">
            {ownerSecurityLog.map((row) => (
              <li className="flex items-start gap-2.5" key={row.label}>
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-oksoft text-ok">
                  <Check className="h-3.5 w-3.5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-foreground">{row.label}</span>
                  <span className="block text-[11.5px] text-muted">{row.value}</span>
                </span>
                <Check className="h-4 w-4 text-ok" />
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            <button className="inline-flex h-10 items-center rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream" type="button">
              Run backup now
            </button>
            <button className="inline-flex h-10 items-center rounded-xl border border-line px-4 text-[12.5px] font-semibold" type="button">
              Download data export
            </button>
          </div>
        </Panel>

        <div className="space-y-5">
          <Panel icon={<ShieldCheck className="h-4 w-4 text-primary" />} title="Two-Factor Authentication">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[12.5px] font-bold">SMS OTP to +251 9** *** 321</p>
                <p className="text-[11.5px] text-muted">Required for payouts, listing deletion and payout-account changes.</p>
              </div>
              <Pill tone="green">Enabled</Pill>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button className="inline-flex h-10 items-center gap-2 rounded-xl border border-line px-4 text-[12.5px] font-semibold" type="button">
                <KeyRound className="h-4 w-4" /> Change phone
              </button>
              <button className="inline-flex h-10 items-center rounded-xl border border-line px-4 text-[12.5px] font-semibold" type="button">
                Recovery codes
              </button>
            </div>
          </Panel>

          <Panel action={<span className="text-[11.5px] text-muted">3 active sessions</span>} icon={<Laptop className="h-4 w-4 text-primary" />} title="Login Activity">
            <ul className="divide-y divide-line text-[12.5px]">
              {sessions.map((session) => (
                <li className="flex items-center gap-3 py-2.5" key={session.device}>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{session.device}</p>
                    <p className="text-[11.5px] text-muted">{session.location} · {session.lastActive}</p>
                  </div>
                  {session.current ? (
                    <Pill tone="green">This device</Pill>
                  ) : (
                    <button className="text-[12px] font-semibold text-danger" type="button">
                      Sign out
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>

      <Card className="mt-5 flex flex-wrap items-center gap-3 p-4 text-[12.5px] text-foreground/80">
        <ShieldCheck className="h-5 w-5 shrink-0 text-primary" />
        <p className="min-w-0 flex-1">
          Sessions expire after 30 minutes of inactivity on shared devices. We never ask for your password or OTP by phone or email.
        </p>
      </Card>
    </PortalShell>
  )
}
