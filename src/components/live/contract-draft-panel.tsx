"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { FileSignature } from "lucide-react"
import { Btn, PanelFrame, apiAction, inputCls, useApi } from "./core"
import { cn } from "@/lib/utils"

interface DraftProperty {
  id: string
  title: string
}

interface DraftAgent {
  id: string
  name: string
  agency: string | null
  role: string
}

interface DraftOffer {
  id: string
  propertyTitle: string
  userName: string
  amountEtb: number
  status: string
}

interface DraftLease {
  id: string
  propertyTitle: string
  unitLabel: string
  tenantName: string
  rentEtb: number
  status: string
}

type ContractView = { id: string }

/** Owner tools to draft an agency mandate (owner → agent) or a lease agreement (landlord → tenant). */
export function ContractDraftPanel() {
  const router = useRouter()
  const [tab, setTab] = useState<"mandate" | "lease" | "offer">("mandate")
  const [busy, setBusy] = useState(false)

  const [propertyId, setPropertyId] = useState("")
  const [agentUserId, setAgentUserId] = useState("")
  const [commissionPct, setCommissionPct] = useState("2.5")
  const [durationMonths, setDurationMonths] = useState("6")

  const [leaseId, setLeaseId] = useState("")
  const [offerId, setOfferId] = useState("")

  const { data: propertiesData } = useApi<{ properties: DraftProperty[] }>("/api/properties?mine=1&status=all")
  const { data: agentsData } = useApi<{ agents: DraftAgent[] }>("/api/agents/directory")
  const { data: leasesData } = useApi<{ leases: DraftLease[] }>("/api/leases")
  const { data: offersData } = useApi<{ offers: DraftOffer[] }>(tab === "offer" ? "/api/offers" : null)

  const properties = propertiesData?.properties ?? []
  const agents = (agentsData?.agents ?? []).filter((agent) => agent.role === "agent")
  const leases = (leasesData?.leases ?? []).filter((lease) => lease.status === "active" || lease.status === "expiring")
  const acceptedOffers = (offersData?.offers ?? []).filter((offer) => offer.status === "accepted")

  const submit = async () => {
    setBusy(true)
    try {
      const payload =
        tab === "mandate"
          ? { kind: "mandate", propertyId, agentUserId, commissionPct: Number(commissionPct), durationMonths: Number(durationMonths) }
          : tab === "lease"
            ? { kind: "lease", leaseId }
            : { kind: "offer", offerId }
      const result = await apiAction<{ contract: ContractView }>("/api/contracts", "POST", payload)
      toast.success(
        tab === "mandate"
          ? "Agency mandate drafted — the agent was notified."
          : tab === "lease"
            ? "Lease agreement drafted — the tenant was notified."
            : "Offer agreement drafted — the buyer was notified.",
      )
      router.push(`/contracts/${result.contract.id}`)
      router.refresh()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to draft the agreement.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <PanelFrame
      action={
        <div className="flex gap-1 rounded-full border border-line/80 bg-surface p-1" role="tablist">
          {(["mandate", "lease", "offer"] as const).map((item) => (
            <button
              aria-selected={tab === item}
              className={cn(
                "inline-flex h-8 items-center rounded-full px-3.5 text-[12px] font-bold transition",
                tab === item ? "ee-bg-brand text-cream shadow-pill" : "text-foreground/70 hover:bg-card hover:text-foreground",
              )}
              key={item}
              onClick={() => setTab(item)}
              role="tab"
              type="button"
            >
              {item === "mandate" ? "Agency mandate" : item === "lease" ? "Lease agreement" : "Offer agreement"}
            </button>
          ))}
        </div>
      }
      icon={<FileSignature className="h-4 w-4" />}
      title="Draft a new agreement"
    >
      {tab === "mandate" ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-[12px] font-semibold text-foreground">Property</span>
            <select className={inputCls} onChange={(event) => setPropertyId(event.target.value)} value={propertyId}>
              <option value="">Choose a listing…</option>
              {properties.map((property) => (
                <option key={property.id} value={property.id}>
                  {property.title}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[12px] font-semibold text-foreground">Agent</span>
            <select className={inputCls} onChange={(event) => setAgentUserId(event.target.value)} value={agentUserId}>
              <option value="">Choose a registered agent…</option>
              {agents.map((agent) => (
                <option key={agent.id} value={agent.id}>
                  {agent.name}
                  {agent.agency ? ` · ${agent.agency}` : ""}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[12px] font-semibold text-foreground">Agency fee (% of sale price)</span>
            <input
              className={inputCls}
              inputMode="decimal"
              max={10}
              min={0.1}
              onChange={(event) => setCommissionPct(event.target.value)}
              step="0.1"
              type="number"
              value={commissionPct}
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[12px] font-semibold text-foreground">Mandate term (months)</span>
            <input
              className={inputCls}
              max={36}
              min={1}
              onChange={(event) => setDurationMonths(event.target.value)}
              type="number"
              value={durationMonths}
            />
          </label>
          <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11.5px] leading-5 text-muted">
              The agent signs the mandate. Signing records your explicit consent and activates their assignment on the property.
            </p>
            <Btn disabled={busy || !propertyId || !agentUserId} onClick={() => void submit()}>
              {busy ? "Drafting…" : "Send mandate to agent"}
            </Btn>
          </div>
        </div>
      ) : tab === "lease" ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className="mb-1.5 block text-[12px] font-semibold text-foreground">Active lease</span>
            <select className={inputCls} onChange={(event) => setLeaseId(event.target.value)} value={leaseId}>
              <option value="">Choose a lease…</option>
              {leases.map((lease) => (
                <option key={lease.id} value={lease.id}>
                  {lease.propertyTitle}
                  {lease.unitLabel ? ` · ${lease.unitLabel}` : ""} — {lease.tenantName}
                </option>
              ))}
            </select>
          </label>
          <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11.5px] leading-5 text-muted">
              The tenant signs the lease agreement. Rent and deposit stay on the lease payment schedule.
            </p>
            <Btn disabled={busy || !leaseId} onClick={() => void submit()}>
              {busy ? "Drafting…" : "Send lease to tenant"}
            </Btn>
          </div>
          {leases.length === 0 && (
            <p className="sm:col-span-2 rounded-2xl border border-dashed border-line bg-surface/40 px-3.5 py-3 text-[12px] text-muted">
              No active leases found. Create a lease under Finance → Leases &amp; rentals first.
            </p>
          )}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className="mb-1.5 block text-[12px] font-semibold text-foreground">Accepted offer</span>
            <select className={inputCls} onChange={(event) => setOfferId(event.target.value)} value={offerId}>
              <option value="">Choose an accepted offer…</option>
              {acceptedOffers.map((offer) => (
                <option key={offer.id} value={offer.id}>
                  {offer.propertyTitle} — {offer.userName} · ETB {Math.round(offer.amountEtb).toLocaleString("en-US")}
                </option>
              ))}
            </select>
          </label>
          <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11.5px] leading-5 text-muted">
              The buyer signs the offer agreement. It records the accepted price and terms; the sale agreement, payment and Carta transfer follow the reservation process.
            </p>
            <Btn disabled={busy || !offerId} onClick={() => void submit()}>
              {busy ? "Drafting…" : "Draft offer agreement"}
            </Btn>
          </div>
          {acceptedOffers.length === 0 && (
            <p className="sm:col-span-2 rounded-2xl border border-dashed border-line bg-surface/40 px-3.5 py-3 text-[12px] text-muted">
              No accepted offers found. Accept an offer under Offers &amp; negotiation first.
            </p>
          )}
        </div>
      )}
    </PanelFrame>
  )
}
