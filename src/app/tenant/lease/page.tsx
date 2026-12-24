import type { Metadata } from "next"
import Link from "next/link"
import { CalendarDays, Check, Download, FileSignature, MapPin, RefreshCw, ShieldCheck } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Card, Panel, Pill, Progress } from "@/components/ee/ui"
import { etb } from "@/lib/ee-data"
import { tenantLease } from "@/lib/tenant-data"

export const metadata: Metadata = {
  title: "My Lease | EthioEstate Tenant Portal",
  description: "View your rental agreement, terms, deposit, lease progress and renewal options.",
}

const documents = [
  { name: "Lease agreement #L-1043", meta: "E-signed Jun 01, 2026 · 6 pages", status: "Signed" },
  { name: "Property inventory", meta: "Signed by both parties · 14 items", status: "Signed" },
  { name: "Deposit receipt", meta: "ETB 70,000 held by EthioEstate", status: "Verified" },
]

const activity = [
  ["Jun 01, 2026", "Lease signed and deposit verified", "done"],
  ["Jun 01, 2026", "Keys handed over at Bole office", "done"],
  ["Dec 05, 2026", "December rent paid on time", "done"],
  ["May 31, 2027", "Lease end date · renewal window opens Mar 01", "upcoming"],
] as const

export default function TenantLeasePage() {
  return (
    <PortalShell portal="tenant">
      <PageHeader
        actions={
          <Link className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-[13px] font-bold text-cream" href="/tenant/payments">
            <CalendarDays className="h-4 w-4" /> Rent payments
          </Link>
        }
        description={`Unit ${tenantLease.unit}, ${tenantLease.location}. Everything you agreed to, plus the documents that back it up.`}
        portal="tenant"
        title="My Lease"
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          <Panel icon={<FileSignature className="h-4 w-4 text-primary" />} title={`Lease #${tenantLease.id}`} action={<Pill tone="green">{tenantLease.status}</Pill>}>
            <div className="flex flex-wrap gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt={tenantLease.propertyTitle} className="h-36 w-52 rounded-xl object-cover" src={tenantLease.image} />
              <div className="min-w-[220px] flex-1">
                <p className="font-display text-[18px] font-extrabold">{tenantLease.propertyTitle}</p>
                <p className="mt-1 flex items-center gap-1.5 text-[12.5px] text-muted">
                  <MapPin className="h-3.5 w-3.5" /> {tenantLease.location}
                </p>
                <dl className="mt-3 grid grid-cols-2 gap-2 text-[12px]">
                  <div className="rounded-xl bg-surface/70 px-3 py-2">
                    <dt className="text-[10.5px] text-muted">Monthly rent</dt>
                    <dd className="font-display text-[15px] font-extrabold text-primary">{etb(tenantLease.monthlyRent)}</dd>
                  </div>
                  <div className="rounded-xl bg-goldsoft/70 px-3 py-2">
                    <dt className="text-[10.5px] text-muted">Next payment</dt>
                    <dd className="font-display text-[15px] font-extrabold">{tenantLease.nextPayment}</dd>
                  </div>
                  <div className="rounded-xl bg-surface/70 px-3 py-2">
                    <dt className="text-[10.5px] text-muted">Deposit</dt>
                    <dd className="font-bold">{etb(tenantLease.deposit)}</dd>
                  </div>
                  <div className="rounded-xl bg-surface/70 px-3 py-2">
                    <dt className="text-[10.5px] text-muted">Lease period</dt>
                    <dd className="font-bold leading-4">{tenantLease.period}</dd>
                  </div>
                </dl>
              </div>
            </div>
            <div className="mt-4">
              <p className="flex items-center justify-between text-[11.5px] font-semibold text-muted">
                <span>Lease term progress</span>
                <span>{tenantLease.termProgress}% · {tenantLease.daysRemaining} days remaining</span>
              </p>
              <Progress className="mt-2" value={tenantLease.termProgress} />
            </div>
          </Panel>

          <Panel title="Lease Terms">
            <dl className="divide-y divide-line text-[12.5px]">
              {tenantLease.terms.map(([label, value]) => (
                <div className="flex flex-wrap justify-between gap-2 py-2.5" key={label}>
                  <dt className="text-muted">{label}</dt>
                  <dd className="font-semibold text-foreground">{value}</dd>
                </div>
              ))}
            </dl>
          </Panel>
        </div>

        <div className="space-y-5">
          <Panel bodyClassName="p-0" title="Documents">
            <ul className="divide-y divide-line">
              {documents.map((doc) => (
                <li className="flex items-center gap-3 p-4" key={doc.name}>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[12.5px] font-bold">{doc.name}</span>
                    <span className="block text-[11.5px] text-muted">{doc.meta}</span>
                  </span>
                  <Pill tone="green">{doc.status}</Pill>
                  <button aria-label={`Download ${doc.name}`} className="grid h-9 w-9 place-items-center rounded-lg border border-line text-primary" type="button">
                    <Download className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Lease Timeline">
            <ol className="space-y-3">
              {activity.map(([date, text, state]) => (
                <li className="flex items-start gap-3" key={text}>
                  <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full ${state === "done" ? "bg-ok text-white" : "bg-surface text-muted ring-1 ring-line"}`}>
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span>
                    <span className="block text-[12px] font-semibold">{text}</span>
                    <span className="block text-[10.5px] text-muted">{date}</span>
                  </span>
                </li>
              ))}
            </ol>
          </Panel>

          <Card className="flex flex-wrap items-center gap-3 p-4">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brandsoft text-primary">
              <RefreshCw className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-display text-[14px] font-bold">Renewal window opens Mar 01, 2027</p>
              <p className="text-[12px] text-muted">You can renew for 12 months with a rent increase capped at 5%.</p>
            </div>
            <Pill tone="gold">Not open yet</Pill>
          </Card>

          <p className="flex items-start gap-2 text-[11.5px] leading-5 text-muted">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            Your deposit is held by EthioEstate and returned within 7 days of move-out after a joint inspection.
          </p>
        </div>
      </div>
    </PortalShell>
  )
}
