import type { Metadata } from "next"
import Link from "next/link"
import { Building2, Globe, Lock, ShieldCheck } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { SettingsPanel } from "@/components/ee/settings-panel"
import { Card, Panel, Pill } from "@/components/ee/ui"

export const metadata: Metadata = {
  title: "System Settings | EthioEstate Administration",
  description: "Platform identity, marketplace rules, localization and administration preferences.",
}

const system = [
  ["Platform name", "EthioEstate"],
  ["Default currency", "ETB · USD equivalent shown"],
  ["Default language", "English / አማርኛ"],
  ["Platform commission", "10% of sale commission"],
  ["Listing freshness window", "30 days before proof-of-life"],
  ["Duplicate screening", "Enabled · title, price & photo match"],
  ["Reservation hold window", "72 hours before refund review"],
  ["Support hours", "Mon–Sat · 08:00–20:00 EAT"],
]

const toggles = [
  { label: "New listing auto-checks", body: "Run duplicate and Carta screening before manual moderation.", on: true },
  { label: "Agent applications open", body: "Allow new independent agents to apply.", on: true },
  { label: "Off-plan pre-construction listings", body: "Require a permit on file before publishing.", on: true },
]

export default function AdminSettingsPage() {
  return (
    <PortalShell portal="admin">
      <PageHeader
        description="Platform rules, localization defaults and administrator workspace preferences."
        portal="admin"
        title="System Settings"
      />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <Panel action={<Pill tone="green">Production</Pill>} icon={<Globe className="h-4 w-4 text-primary" />} title="Platform Configuration">
          <dl className="space-y-2.5 text-[12.5px]">
            {system.map(([label, value]) => (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface/60 px-3 py-2" key={label}>
                <dt className="text-muted">{label}</dt>
                <dd className="text-right font-semibold text-foreground">{value}</dd>
              </div>
            ))}
          </dl>
        </Panel>

        <div className="space-y-5">
          <Panel title="Marketplace Rules">
            <ul className="divide-y divide-line">
              {toggles.map((row) => (
                <li className="flex items-start gap-3 py-3" key={row.label}>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[12.5px] font-semibold">{row.label}</span>
                    <span className="block text-[11.5px] leading-5 text-muted">{row.body}</span>
                  </span>
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 flex h-5 w-9 shrink-0 items-center rounded-full px-0.5 ${row.on ? "bg-primary" : "bg-line"}`}
                  >
                    <span className={`h-4 w-4 rounded-full bg-card ${row.on ? "ml-auto" : ""}`} />
                  </span>
                  <span className="sr-only">{row.on ? "Enabled" : "Disabled"}</span>
                </li>
              ))}
            </ul>
          </Panel>

          <Card className="flex flex-wrap items-center gap-3 p-4">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brandsoft text-primary">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-display text-[14px] font-bold">Security, roles &amp; audit log</p>
              <p className="text-[12px] text-muted">RBAC, MFA and the privileged action log have their own page.</p>
            </div>
            <Link className="ee-btn ee-btn-ghost h-10 px-4 text-[12px] font-bold" href="/admin/messaging">
              Messaging provider
            </Link>
            <Link className="ee-btn ee-btn-ghost h-10 px-4 text-[12px] font-bold" href="/admin/security">
              Open security
            </Link>
          </Card>
        </div>
      </div>

      <div className="mt-5">
        <SettingsPanel portalName="Administration" />
      </div>

      <Card className="mt-5 flex flex-wrap items-center gap-3 p-4 text-[12px] leading-5 text-foreground/80">
        <Building2 className="h-5 w-5 shrink-0 text-primary" />
        <p className="min-w-0 flex-1">
          Changes to commission rates, freshness rules or payment gateways are recorded in the audit log and require dual approval.
        </p>
        <Lock className="h-4 w-4 shrink-0 text-muted" />
        <span className="sr-only">Changes require dual approval</span>
      </Card>
    </PortalShell>
  )
}
