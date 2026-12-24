import type { Metadata } from "next"
import { KeyRound, ShieldCheck, Users } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Metric, Panel, Pill } from "@/components/ee/ui"
import { adminAuditLogs, adminRoles } from "@/lib/admin-data"

export const metadata: Metadata = {
  title: "Security & Roles | EthioEstate Administration",
  description: "Role-based access control, multi-factor authentication and the platform audit log.",
}

export default function AdminSecurityPage() {
  return (
    <PortalShell portal="admin">
      <PageHeader
        description="Who can access what, how accounts are protected and a tamper-evident record of every privileged action."
        portal="admin"
        title="Security & Roles"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={<Users className="h-5 w-5" />} label="Staff accounts" value="35" />
        <Metric label="Roles" tone="gold" value={adminRoles.length} />
        <Metric icon={<ShieldCheck className="h-5 w-5" />} label="MFA enabled" tone="green" value="100%" />
        <Metric label="Audit events (30 days)" value="2,938" />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <Panel bodyClassName="p-0" icon={<Users className="h-4 w-4 text-primary" />} title="Role-Based Access Control">
          <ul className="divide-y divide-line">
            {adminRoles.map((role) => (
              <li className="flex flex-wrap items-center gap-3 p-4 text-[12.5px]" key={role.role}>
                <div className="min-w-[160px] flex-1">
                  <p className="font-bold">{role.role}</p>
                  <p className="text-[11.5px] text-muted">{role.scope}</p>
                </div>
                <Pill tone="grey">{role.users} users</Pill>
                <button className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-[12px] font-semibold hover:border-primary/40" type="button">
                  Manage
                </button>
              </li>
            ))}
          </ul>
        </Panel>

        <div className="space-y-5">
          <Panel icon={<ShieldCheck className="h-4 w-4 text-primary" />} title="Security Status">
            <ul className="space-y-2.5 text-[12.5px]">
              <li className="flex items-center justify-between gap-3">
                <span>Multi-factor authentication</span><Pill tone="green">Active ✓</Pill>
              </li>
              <li className="flex items-center justify-between gap-3">
                <span>Session timeout</span><span className="font-semibold">30 minutes</span>
              </li>
              <li className="flex items-center justify-between gap-3">
                <span>Payout dual approval</span><Pill tone="green">Required</Pill>
              </li>
              <li className="flex items-center justify-between gap-3">
                <span>Suspicious logins blocked (30 days)</span><span className="font-semibold">12</span>
              </li>
            </ul>
            <button className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-line text-[12.5px] font-semibold" type="button">
              <KeyRound className="h-4 w-4" /> Enforce MFA for all staff
            </button>
          </Panel>

          <Panel title="System Integrations">
            <ul className="space-y-2 text-[12px] text-foreground/80">
              <li className="flex items-center justify-between"><span>Payment gateways</span><Pill tone="green">4 connected</Pill></li>
              <li className="flex items-center justify-between"><span>E-signature &amp; OTP</span><Pill tone="green">Active</Pill></li>
              <li className="flex items-center justify-between"><span>Maps &amp; geocoding</span><Pill tone="green">Active</Pill></li>
              <li className="flex items-center justify-between"><span>SMS provider</span><Pill tone="green">Active</Pill></li>
            </ul>
          </Panel>
        </div>
      </div>

      <Panel className="mt-5" bodyClassName="p-0" title="Audit Log">
        <ul className="divide-y divide-line">
          {adminAuditLogs.map((log) => (
            <li className="flex flex-wrap items-center gap-3 p-4 text-[12.5px]" key={`${log.time}-${log.target}`}>
              <span className="min-w-[180px] flex-1">
                <span className="block font-semibold">{log.action}</span>
                <span className="block text-[11.5px] text-muted">{log.target}</span>
              </span>
              <span className="text-[11.5px] text-muted">by {log.actor}</span>
              <span className="whitespace-nowrap text-[11.5px] text-muted">{log.time}</span>
            </li>
          ))}
        </ul>
      </Panel>
    </PortalShell>
  )
}
