import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, FileSignature, PenLine, Wallet } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { Card, Pill } from "@/components/ee/ui"
import { buyerContracts, type ContractStatus } from "@/lib/contract-store"
import { formatEthiopianDate, formatGregorianDate } from "@/lib/format"

export const metadata: Metadata = {
  title: "My Contracts | EthioEstate",
  description: "Track sale and lease contracts, electronic signatures and completion payments in one place.",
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

export default function ContractsPage() {
  const contracts = buyerContracts(BUYER_DEMO_ID)

  return (
    <PortalShell active="Contracts" portal="customer">
      <header>
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-golddeep">Transactions</p>
        <h1 className="mt-1 font-display text-2xl font-extrabold text-foreground sm:text-[28px]">My Contracts</h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted">
          Review each agreement, sign it electronically with a drawn signature or phone OTP, and settle the remaining amount.
        </p>
      </header>

      <ul className="mt-5 space-y-4">
        {contracts.map((contract) => {
          const meta = statusMeta[contract.status]
          return (
            <li key={contract.id}>
              <Card className="min-w-0 p-4">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    alt={contract.title}
                    className="h-24 w-full rounded-xl object-cover sm:w-40"
                    src={contract.image}
                  />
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
                        <dt className="inline text-muted">
                          {contract.status === "completed" ? "Amount paid: " : "Amount due now: "}
                        </dt>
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
                    <p className="mt-2 flex items-center gap-1.5 text-[11.5px] font-semibold text-primary">
                      <FileSignature className="h-3.5 w-3.5" /> {meta.step}
                      {contract.status === "completed" && contract.payment && (
                        <span className="flex items-center gap-1 font-medium text-muted">
                          <Wallet className="ml-2 h-3.5 w-3.5" /> {contract.payment.method} · {contract.payment.reference}
                        </span>
                      )}
                      {contract.signature && contract.status !== "completed" && (
                        <span className="flex items-center gap-1 font-medium text-muted">
                          <PenLine className="ml-2 h-3.5 w-3.5" /> Signed {formatGregorianDate(contract.signature.signedAt)}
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
    </PortalShell>
  )
}
