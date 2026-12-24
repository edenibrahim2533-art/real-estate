import type { Metadata } from "next"
import Link from "next/link"
import { BadgeCheck, FileCheck2, FileText, ShieldCheck, Upload } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Card, Metric, Panel, Pill, Progress } from "@/components/ee/ui"
import { ownerVerification } from "@/lib/owner-data"

export const metadata: Metadata = {
  title: "KYC & Verification | EthioEstate Owner Portal",
  description: "Manage identity and Carta (title deed) verification for your owner account and properties.",
}

const documents = [
  { name: "National ID (front & back)", meta: "Uploaded Dec 02, 2026 · expires 2031", status: "Verified" },
  { name: "Carta – Bole apartment (ET-PR-10492)", meta: "Carta No. CARTA-AA-10234", status: "Verified" },
  { name: "Carta – Ayat villa (ET-PR-10377)", meta: "Under title validation", status: "In Review" },
  { name: "Bank statement / payout account", meta: "CBE •••• 4821", status: "Verified" },
]

export default function OwnerVerificationPage() {
  return (
    <PortalShell portal="owner">
      <PageHeader
        actions={
          <Link className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-[13px] font-bold text-cream" href="/owner/properties">
            Manage listings
          </Link>
        }
        description="Verification builds buyer trust: KYC-confirmed owners and Carta-checked titles appear higher in search results."
        portal="owner"
        title="KYC & Verification"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={<ShieldCheck className="h-5 w-5" />} label="KYC status" tone="green" value="Verified" />
        <Metric icon={<BadgeCheck className="h-5 w-5" />} label="Trust score" tone="gold" value="96 / 100" />
        <Metric icon={<FileText className="h-5 w-5" />} label="Titles verified" tone="green" value="3 of 4" />
        <Metric icon={<FileCheck2 className="h-5 w-5" />} label="Documents on file" value={documents.length} />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Panel title="Verification Checklist">
          <ul className="space-y-4">
            {ownerVerification.map((item) => (
              <li key={item.label}>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-bold">{item.label}</p>
                    <p className="text-[11.5px] text-muted">{item.detail}</p>
                  </div>
                  <Pill tone={item.tone}>{item.status}</Pill>
                </div>
                <Progress className="mt-2.5" tone={item.tone === "gold" ? "#d6a441" : "#1f7a4d"} value={item.progress} />
              </li>
            ))}
          </ul>
        </Panel>

        <Panel bodyClassName="p-0" title="Documents">
          <ul className="divide-y divide-line">
            {documents.map((doc) => (
              <li className="flex items-center gap-3 p-4" key={doc.name}>
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brandsoft text-primary">
                  <FileText className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-bold">{doc.name}</p>
                  <p className="text-[11.5px] text-muted">{doc.meta}</p>
                </div>
                <Pill tone={doc.status === "Verified" ? "green" : "gold"}>{doc.status}</Pill>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Card className="mt-5 flex flex-wrap items-center gap-4 p-4">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-goldsoft text-golddeep">
          <Upload className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-[15px] font-bold">Upload a missing or updated document</p>
          <p className="text-[12.5px] text-muted">Unclear documents are the most common reason for a title review to be returned.</p>
        </div>
        <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-line bg-card px-4 text-[12.5px] font-semibold hover:border-primary/40">
          <Upload className="h-4 w-4" /> Choose file
          <input accept="application/pdf,image/*" className="sr-only" type="file" />
        </label>
      </Card>
    </PortalShell>
  )
}
