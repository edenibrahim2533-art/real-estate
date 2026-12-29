import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowRight, FileSignature, PenLine, Wallet } from "lucide-react"
import { Card, Pill } from "@/components/ee/ui"
import type { PortalKey } from "@/lib/portal-nav"
import type { ContractKind, ContractStatus, ContractView } from "@/lib/contract-store"
import type { User } from "@/lib/data-store"
import { formatEthiopianDate, formatGregorianDate } from "@/lib/format"

const KIND_LABEL: Record<ContractKind, { label: string; seller: string; buyer: string }> = {
  sale: { label: "Sale", seller: "Seller", buyer: "Buyer" },
  lease: { label: "Lease", seller: "Landlord", buyer: "Tenant" },
  mandate: { label: "Mandate", seller: "Owner", buyer: "Agent" },
  offer: { label: "Offer", seller: "Seller", buyer: "Buyer" },
}

export const CONTRACT_STATUS_META: Record<
  ContractStatus,
  { label: string; tone: "green" | "gold" | "blue" | "grey"; action: string; step: string }
> = {
  review: { label: "Awaiting review", tone: "gold", action: "Review contract", step: "Step 1 of 4" },
  signature: { label: "Awaiting signature", tone: "blue", action: "Sign contract", step: "Step 2 of 4" },
  payment: { label: "Awaiting payment", tone: "gold", action: "Make payment", step: "Step 3 of 4" },
  completed: { label: "Completed", tone: "green", action: "View signed contract", step: "Completed" },
}

export function contractPortalFor(role: User["role"]): PortalKey {
  if (role === "admin") return "admin"
  if (role === "owner" || role === "developer") return "owner"
  if (role === "agent") return "agent"
  return "customer"
}

const etb = (value: number) => `ETB ${value.toLocaleString("en-US")}`

export function ContractList({
  contracts,
  showBuyer = false,
  viewerId,
  empty,
}: {
  contracts: ContractView[]
  showBuyer?: boolean
  /** When set, only the buyer named on a contract gets the step action label; everyone else sees "View contract". */
  viewerId?: string
  empty?: ReactNode
}) {
  if (contracts.length === 0) {
    return (
      <Card className="mt-5 p-6 text-center">
        {empty ?? (
          <p className="text-sm leading-6 text-muted">
            No contracts yet. Converting an active reservation drafts a sale agreement here for review and e-signature.
          </p>
        )}
      </Card>
    )
  }

  return (
    <ul className="mt-5 space-y-4">
      {contracts.map((contract) => {
        const meta = CONTRACT_STATUS_META[contract.status]
        const action = viewerId && contract.buyerId !== viewerId ? "View contract" : meta.action
        const kind = contract.kind ?? "sale"
        const kindMeta = KIND_LABEL[kind]
        const step =
          contract.status === "completed" ? meta.step : meta.step.replace("of 4", kind === "sale" ? "of 4" : "of 3")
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
                    <Pill tone="grey">{kindMeta.label}</Pill>
                  </div>
                  <p className="mt-0.5 text-[12px] text-muted">
                    {contract.id} · {contract.location}
                  </p>
                  {showBuyer && (
                    <p className="mt-0.5 text-[12px] text-muted">
                      {kindMeta.buyer}: <span className="font-semibold text-foreground">{contract.buyerName}</span> ·{" "}
                      {kindMeta.seller}: <span className="font-semibold text-foreground">{contract.seller}</span>
                    </p>
                  )}
                  <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-[12px]">
                    <div>
                      <dt className="inline text-muted">
                        {kind === "sale"
                          ? contract.status === "completed"
                            ? "Amount paid: "
                            : "Amount due now: "
                          : kind === "lease"
                            ? "Monthly rent: "
                            : "Agency fee: "}
                      </dt>
                      <dd className="inline font-bold text-foreground">
                        {kind === "sale"
                          ? etb(contract.amountDueEtb)
                          : kind === "lease"
                            ? etb(contract.priceEtb)
                            : `${(contract.meta as { commissionPct?: number } | undefined)?.commissionPct ?? contract.commission.listingAgentPct}%`}
                      </dd>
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
                    <FileSignature className="h-3.5 w-3.5" /> {step}
                    {contract.status === "completed" && contract.payment && (
                      <span className="flex items-center gap-1 font-medium text-muted">
                        <Wallet className="ml-1 h-3.5 w-3.5" /> {contract.payment.method} · {contract.payment.reference}
                      </span>
                    )}
                    {contract.signature && contract.status !== "completed" && (
                      <span className="flex items-center gap-1 font-medium text-muted">
                        <PenLine className="ml-1 h-3.5 w-3.5" /> Signed {formatGregorianDate(contract.signature.signedAt)}
                      </span>
                    )}
                  </p>
                </div>
                <Link
                  className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream transition hover:bg-deep"
                  href={`/contracts/${contract.id}`}
                >
                  {action} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </Card>
          </li>
        )
      })}
    </ul>
  )
}
