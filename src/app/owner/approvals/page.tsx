import type { Metadata } from "next"
import Link from "next/link"
import { AlertTriangle, Check, ClipboardList, Clock, FileText, ShieldCheck } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Card, Metric, Panel, Pill } from "@/components/ee/ui"
import { ownerProperties } from "@/lib/owner-data"

export const metadata: Metadata = {
  title: "Approvals & Submissions | EthioEstate Owner Portal",
  description: "Track listing submissions that are pending review, need action or were rejected.",
}

const statusTone = { Published: "green", "Pending Review": "gold", "Action Required": "red", Draft: "grey", Rejected: "red" } as const

const steps = [
  { label: "Submitted", detail: "Listing, media and documents received", done: true },
  { label: "Automated checks", detail: "Duplicate, CARTA and proof-of-life screening", done: true },
  { label: "Reviewer approval", detail: "EthioEstate moderation team reviews", active: true },
  { label: "Published", detail: "Visible on the marketplace", done: false },
]

export default function OwnerApprovalsPage() {
  const queue = ownerProperties.filter((p) => p.status !== "Published")
  const pending = ownerProperties.filter((p) => p.status === "Pending Review")
  const action = ownerProperties.filter((p) => p.status === "Action Required")
  const rejected = ownerProperties.filter((p) => p.status === "Rejected")
  const focus = pending[0]

  return (
    <PortalShell portal="owner">
      <PageHeader
        description="Every submission that is waiting on moderation or on you. Open a listing to fix documents, answer the reviewer or resubmit."
        portal="owner"
        title="Approvals & Submissions"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={<ClipboardList className="h-5 w-5" />} label="In queue" tone="gold" value={queue.length} />
        <Metric icon={<Clock className="h-5 w-5" />} label="Pending review" tone="gold" value={pending.length} />
        <Metric icon={<AlertTriangle className="h-5 w-5" />} label="Needs your action" tone="red" value={action.length} />
        <Metric icon={<FileText className="h-5 w-5" />} label="Rejected" tone="red" value={rejected.length} />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Panel bodyClassName="p-0" title={`Submissions (${queue.length})`}>
          <ul className="divide-y divide-line">
            {queue.map((item) => (
              <li className="flex flex-wrap items-start gap-4 p-4" key={item.id}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img alt={item.title} className="h-16 w-20 rounded-xl object-cover" src={item.image} />
                <div className="min-w-[200px] flex-1">
                  <p className="text-[13.5px] font-bold">{item.title}</p>
                  <p className="text-[11.5px] text-muted">{item.location} · {item.id}</p>
                  <p className="mt-1 text-[11.5px] text-muted">Submitted {item.submitted}</p>
                  {item.reviewerNote && (
                    <p className="mt-2 rounded-lg bg-dangersoft px-3 py-2 text-[12px] leading-5 text-foreground/85">{item.reviewerNote}</p>
                  )}
                </div>
                <div className="flex flex-col items-end gap-2">
                  <Pill tone={statusTone[item.status]}>{item.status}</Pill>
                  <Link
                    className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-[12px] font-semibold hover:border-primary/40"
                    href={`/owner/properties/${item.id}`}
                  >
                    Open listing
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </Panel>

        <div className="space-y-5">
          {focus && (
            <Panel
              action={<Pill tone="gold">In review</Pill>}
              icon={<ClipboardList className="h-4 w-4 text-primary" />}
              title={`Review timeline · ${focus.id}`}
            >
              <ol className="space-y-3">
                {steps.map((step) => (
                  <li className="flex items-start gap-3" key={step.label}>
                    <span
                      className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full ${
                        step.done ? "bg-ok text-white" : step.active ? "bg-goldsoft text-golddeep ring-2 ring-gold" : "bg-surface text-muted ring-1 ring-line"
                      }`}
                    >
                      {step.done ? <Check className="h-3.5 w-3.5" /> : <Clock className="h-3.5 w-3.5" />}
                    </span>
                    <div>
                      <p className="text-[12.5px] font-bold">{step.label}</p>
                      <p className="text-[11.5px] text-muted">{step.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <p className="mt-4 text-[12px] leading-5 text-muted">
                Typical review time is under 24 hours. You will receive a notification when the reviewer publishes or returns the listing.
              </p>
            </Panel>
          )}

          <Card className="flex flex-wrap items-center gap-3 p-4">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-brandsoft text-primary">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-display text-[14px] font-bold">Need to verify a title deed?</p>
              <p className="text-[12px] text-muted">Carta checks run from your verification page.</p>
            </div>
            <Link className="inline-flex h-10 items-center rounded-xl border border-line px-3.5 text-[12px] font-semibold hover:border-primary/40" href="/owner/verification">
              Open verification
            </Link>
          </Card>
        </div>
      </div>
    </PortalShell>
  )
}
