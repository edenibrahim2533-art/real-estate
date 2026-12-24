import type { Metadata } from "next"
import Link from "next/link"
import { FileSignature, ShieldCheck } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Metric, Panel, Pill } from "@/components/ee/ui"
import { etb } from "@/lib/ee-data"
import { adminContracts } from "@/lib/admin-data"

export const metadata: Metadata = {
  title: "Contracts & E-Signatures | EthioEstate Administration",
  description: "Monitor sale and lease agreements, e-signatures and completion payments.",
}

const tone = { Completed: "green", Pending: "gold", "Awaiting signature": "blue", "Payment pending": "gold" } as const

export default function AdminContractsPage() {
  return (
    <PortalShell portal="admin">
      <PageHeader
        description="Every sale and lease agreement, with its e-signature and payment state. Completed contracts store the signed PDF and payment reference."
        portal="admin"
        title="Contracts & E-Signatures"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={<FileSignature className="h-5 w-5" />} label="Active contracts" value="87" hint="+9.4%" />
        <Metric label="Completed this month" tone="green" value="31" />
        <Metric label="Awaiting signature" tone="gold" value="14" />
        <Metric label="Payment pending" tone="gold" value="9" />
      </div>

      <Panel className="mt-5" bodyClassName="p-0" title={`Contracts (${adminContracts.length})`}>
        <ul className="divide-y divide-line">
          {adminContracts.map((contract) => (
            <li className="flex flex-wrap items-center gap-4 p-4" key={contract.title}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt="" className="h-14 w-20 rounded-xl object-cover" src={contract.image} />
              <div className="min-w-[200px] flex-1">
                <p className="text-[13px] font-bold">{contract.title}</p>
                <p className="text-[11.5px] text-muted">{contract.meta}</p>
              </div>
              <span className="font-display text-[15px] font-extrabold">{etb(contract.value)}</span>
              <Pill tone={tone[contract.status as keyof typeof tone]}>{contract.status}</Pill>
              <Link className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-[12px] font-semibold hover:border-primary/40" href="/contracts">
                Open workspace
              </Link>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2 border-t border-line px-4 py-3 text-[11.5px] text-muted">
          <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
          Contracts are signed with OTP verification. Any amendment creates a new version and notifies both parties.
        </div>
      </Panel>
    </PortalShell>
  )
}
