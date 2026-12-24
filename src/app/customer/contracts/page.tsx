import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, FileSignature, ShieldCheck } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Card, Metric, Pill } from "@/components/ee/ui"
import { buyerContracts, type ContractStatus } from "@/lib/contract-store"
import { formatEthiopianDate, formatGregorianDate } from "@/lib/format"

export const metadata: Metadata = {
  title: "My Contracts | EthioEstate Customer Portal",
  description: "Review sale and lease agreements, sign electronically and settle completion payments.",
}

export const dynamic = "force-dynamic"

const BUYER_DEMO_ID = "u-buyer"

const statusMeta: Record<ContractStatus, { label: string; tone: "green" | "gold" | "blue" | "grey"; action: string; step: string }> = {
  review: { label: "Awaiting review", tone: "gold", action: "Review contract", step: "Step 1 of 4" },
  signature: { label: "Awaiting signature", tone: "blue", action: "Sign contract", step: "Step 2 of 4" },
  payment: { label: "Awaiting payment", tone: "gold", action: "Make payment", step: "Step 3 of 4" },
  completed: { label: "Completed", tone: "green", action: "View signed contract", step: "Completed" },
}

const etb = (value: number) => `ETB ${value.toLocaleString("en-US")}`

export default function CustomerContractsPage() {
  const contracts = buyerContracts(BUYER_DEMO_ID)
  const active = contracts.filter((contract) => contract.status !== "completed")

  return (
    <PortalShell portal="customer">
      <PageHeader
        description="Sale and lease agreements linked to your reservations. Each contract walks through review, OTP e-signature, payment and completion."
        portal="customer"
        title="Contracts & E-Signatures"
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <Metric icon={<FileSignature className="h-5 w-5" />} label="Active contracts" tone="gold" value={active.length} />
        <Metric label="Completed" tone="green" value={contracts.length - active.length} />
        <Metric label="Awaiting your action" value={contracts.filter((contract) => contract.status !== "completed").length} />
      </div>

      <ul className="mt-5 space-y-4">
        {contracts.map((contract) => {
          const meta = statusMeta[contract.status]
          return (
            <li key={contract.id}>
              <Card className="min-w-0 p-4">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img alt={contract.title} className="h-24 w-full rounded-xl object-cover sm:w-40" src={contract.image} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-[16px] font-extrabold text-foreground">{contract.title}</h2>
                      <Pill tone={meta.tone}>{meta.label}</Pill>
                    </div>
                    <p className="mt-0.5 text-[12px] text-muted">
                      {contract.id} · {contract.location}
                    </p>
                    <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-[12px]">
                      <div>
                        <dt className="inline text-muted">{contract.status === "completed" ? "Amount paid: " : "Amount due now: "}</dt>
                        <dd className="inline font-bold text-foreground">{etb(contract.amountDueEtb)}</dd>
                      </div>
                      <div>
                        <dt className="inline text-muted">Completion: </dt>
                        <dd className="inline font-semibold text-foreground">
                          {formatGregorianDate(contract.completionDate)}{" "}
                          <span className="amharic text-muted">({formatEthiopianDate(contract.completionDate)} ዓ.ም)</span>
                        </dd>
                      </div>
                    </dl>
                    <p className="mt-2 flex flex-wrap items-center gap-2 text-[11.5px] font-semibold text-primary">
                      <FileSignature className="h-3.5 w-3.5" /> {meta.step}
                      {contract.status === "completed" && contract.payment && (
                        <span className="font-medium text-muted">
                          {contract.payment.method} · {contract.payment.reference}
                        </span>
                      )}
                    </p>
                  </div>
                  <Link
                    className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream transition hover:bg-deep"
                    href={`/contracts/${contract.id}`}
                  >
                    {meta.action} <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </Card>
            </li>
          )
        })}
      </ul>

      <Card className="mt-5 flex flex-wrap items-center gap-3 p-4 text-[12px] leading-5 text-foreground/80">
        <ShieldCheck className="h-5 w-5 shrink-0 text-primary" />
        <p className="min-w-0 flex-1">
          Contracts are e-signed with a drawn signature or a one-time SMS code. The signed PDF is stored on the contract page and emailed to you.
        </p>
        <Link className="inline-flex h-10 items-center rounded-xl border border-line px-4 font-semibold" href="/contracts">
          Open contracts workspace
        </Link>
      </Card>
    </PortalShell>
  )
}
