"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Check, CheckCircle2, Clock, CreditCard, ExternalLink, FileText, Loader2, Rocket, Sparkles, Wallet, Zap } from "lucide-react"
import { Badge, Btn, PanelFrame, StateRow, StatCard, Td, Th, apiAction, dateLabel, etb, inputCls, useApi } from "./core"
import { cn } from "@/lib/utils"

/* -------------------------------- wallet ---------------------------------- */

interface WalletData {
  wallet: { balanceEtb: number; pendingEtb: number; updatedAt: string }
  transactions: Array<{ id: string; kind: string; amountEtb: number; status?: string; memo: string; createdAt: string; reference?: string | null }>
}

interface WalletIntent {
  id: string
  reference: string
  provider: string
  amountEtb: number
  status: string
  purpose: string
  checkoutUrl: string | null
  createdAt: string
}

interface PaymentsData {
  providers: Array<{ id: string; name: string; configured: boolean; checkoutReady?: boolean }>
  intents: WalletIntent[]
}

const MIN_TOPUP_ETB = 10

export function WalletPanel() {
  const { data, loading, error, reload } = useApi<WalletData>("/api/wallet")
  const payments = useApi<PaymentsData>("/api/payments")
  const [amount, setAmount] = useState("")
  const [message, setMessage] = useState("")
  const [busy, setBusy] = useState(false)
  const [topupAmount, setTopupAmount] = useState("")
  const [topupMessage, setTopupMessage] = useState("")
  const [topupBusy, setTopupBusy] = useState(false)

  const chapa = payments.data?.providers.find((provider) => provider.id === "chapa")
  const chapaReady = Boolean(chapa && (chapa.checkoutReady ?? chapa.configured))
  const topups = (payments.data?.intents ?? []).filter((intent) => intent.purpose === "wallet_topup").slice(0, 5)

  const topUp = async () => {
    const value = Number(topupAmount)
    if (!Number.isInteger(value) || value < MIN_TOPUP_ETB) {
      setTopupMessage(`Enter a whole amount of at least ${MIN_TOPUP_ETB} ETB.`)
      return
    }
    setTopupBusy(true)
    setTopupMessage("")
    try {
      const { intent } = await apiAction<{ intent: WalletIntent }>("/api/wallet/topup", "POST", { amountEtb: value })
      if (!intent.checkoutUrl) throw new Error("Chapa did not return a checkout link. Try again in a moment.")
      if (window.self !== window.top) {
        // Inside an embedded preview the Chapa checkout must open in its own tab.
        window.open(intent.checkoutUrl, "_blank", "noopener,noreferrer")
        setTopupMessage("Chapa checkout opened in a new tab. Finish the payment there, then reload this page.")
        setTopupBusy(false)
        payments.reload()
        return
      }
      setTopupMessage("Redirecting to the Chapa checkout…")
      window.location.assign(intent.checkoutUrl)
    } catch (err) {
      setTopupMessage(err instanceof Error ? err.message : "Unable to start the Chapa checkout.")
      setTopupBusy(false)
    }
  }

  const withdraw = async () => {
    setBusy(true)
    setMessage("")
    try {
      await apiAction("/api/wallet", "POST", { amountEtb: Number(amount) })
      setAmount("")
      setMessage("Payout request recorded. The amount is reserved in your wallet; no money has left the platform yet. An admin must complete the external transfer.")
      reload()
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Payout request failed")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard icon={<Wallet className="h-[18px] w-[18px]" />} label="Available balance" value={etb(data?.wallet.balanceEtb ?? 0)} />
        <StatCard icon={<Clock className="h-[18px] w-[18px]" />} label="Pending" tone="gold" value={etb(data?.wallet.pendingEtb ?? 0)} />
        <StatCard icon={<FileText className="h-[18px] w-[18px]" />} label="Transactions" tone="blue" value={data?.transactions.length ?? 0} />
      </div>
      <PanelFrame icon={<CreditCard className="h-4 w-4" />} title="Add funds with Chapa">
        {payments.loading && !payments.data ? (
          <StateRow loading onRetry={payments.reload} />
        ) : chapaReady ? (
          <>
            <p className="text-[12.5px] leading-5 text-muted">
              {"You'll be taken to Chapa's secure checkout to pay with Telebirr, CBE Birr, card or M-Pesa. Your wallet is credited once Chapa confirms the payment."}
            </p>
            <div className="mt-3 flex flex-wrap items-end gap-2">
              <div className="min-w-[180px] flex-1">
                <label className="mb-1.5 block text-[12px] font-semibold text-foreground" htmlFor="wallet-topup-amount">
                  Top-up amount (ETB)
                </label>
                <input
                  className={inputCls}
                  id="wallet-topup-amount"
                  inputMode="numeric"
                  min={MIN_TOPUP_ETB}
                  onChange={(e) => setTopupAmount(e.target.value)}
                  placeholder="1000"
                  step={1}
                  type="number"
                  value={topupAmount}
                />
              </div>
              <Btn disabled={topupBusy || !Number(topupAmount)} onClick={topUp}>
                {topupBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />} Pay with Chapa
              </Btn>
            </div>
            <p className="mt-1.5 text-[11px] text-muted">Minimum {MIN_TOPUP_ETB} ETB · charged in ETB · no fee added by EthioEstate</p>
          </>
        ) : (
          <div className="rounded-2xl border border-line/80 bg-surface/50 p-3.5 text-[12.5px] leading-5 text-muted" role="status">
            <p className="font-semibold text-foreground">Chapa checkout is not connected yet</p>
            <p className="mt-1">
              An admin needs to add the Chapa secret key under Admin → Payments before wallet top-ups can be paid online. Payout requests below
              are recorded for manual external settlement.
            </p>
          </div>
        )}
        {topupMessage && (
          <p aria-live="polite" className="mt-2 rounded-2xl border border-primary/15 bg-brandsoft/80 px-3.5 py-2.5 text-[12.5px] font-medium text-primary">
            {topupMessage}
          </p>
        )}
        {topups.length > 0 && (
          <div className="mt-4">
            <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-muted">Recent Chapa top-ups</p>
            <ul className="divide-y divide-line rounded-xl border border-line">
              {topups.map((intent) => (
                <li className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5" key={intent.id}>
                  <span className="min-w-0">
                    <span className="block text-[12.5px] font-semibold">{etb(intent.amountEtb)}</span>
                    <span className="block font-mono text-[10.5px] text-muted">{intent.reference}</span>
                  </span>
                  <span className="flex items-center gap-2">
                    <Badge tone={intent.status === "paid" ? "green" : intent.status === "pending" ? "gold" : "red"}>{intent.status}</Badge>
                    <Link
                      className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-primary hover:underline"
                      href={`/payments/return?reference=${encodeURIComponent(intent.reference)}`}
                    >
                      {intent.status === "pending" ? "Complete payment" : "Details"}
                      {intent.status === "pending" ? <ExternalLink aria-hidden="true" className="h-3 w-3" /> : null}
                    </Link>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </PanelFrame>
      <PanelFrame icon={<Wallet className="h-4 w-4" />} title="Wallet payout">
        <div className="flex flex-wrap items-end gap-2">
          <div className="min-w-[180px] flex-1">
            <label className="mb-1.5 block text-[12px] font-semibold text-foreground" htmlFor="wallet-amount">
              Amount (ETB)
            </label>
            <input className={inputCls} id="wallet-amount" inputMode="decimal" onChange={(e) => setAmount(e.target.value)} placeholder="5000" value={amount} />
          </div>
          <Btn disabled={busy || !Number(amount)} onClick={withdraw}>
            <Wallet className="h-4 w-4" /> Withdraw
          </Btn>
        </div>
        {message && <p className="mt-2 rounded-2xl border border-primary/15 bg-brandsoft/80 px-3.5 py-2.5 text-[12.5px] font-medium text-primary">{message}</p>}
      </PanelFrame>
      <PanelFrame icon={<FileText className="h-4 w-4" />} title="Transaction history">
        <StateRow loading={loading && !data} error={error} empty={!loading && (data?.transactions.length ?? 0) === 0} onRetry={reload} />
        {(data?.transactions.length ?? 0) > 0 && (
          <ul className="divide-y divide-line">
            {data!.transactions.map((tx) => (
              <li className="flex flex-wrap items-center justify-between gap-2 py-2.5" key={tx.id}>
                <span className="min-w-0">
                  <span className="block text-[12.5px] font-semibold">{tx.memo || tx.kind}</span>
                  <span className="block text-[11px] text-muted">{dateLabel(tx.createdAt)}</span>
                </span>
                <span className={tx.amountEtb >= 0 ? "text-[13px] font-bold text-ok" : "text-[13px] font-bold text-danger"}>
                  {tx.amountEtb >= 0 ? "+" : ""}
                  {etb(tx.amountEtb)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </PanelFrame>
    </div>
  )
}

/* ------------------------------ commissions -------------------------------- */

interface CommissionEntry {
  id: string
  partyName: string
  role: string
  percent: number
  amountEtb: number
  paidEtb?: number
  status: string
}

interface CommissionSplit {
  id: string
  dealId: string
  propertyTitle: string
  grossEtb: number
  status: string
  createdAt: string
  settledAt?: string | null
  entries: CommissionEntry[]
}

export function CommissionsPanel({ canSettle }: { canSettle?: boolean }) {
  const { data, loading, error, reload } = useApi<{ splits: CommissionSplit[] }>("/api/commissions")
  const [message, setMessage] = useState("")
  const [busy, setBusy] = useState("")
  const splits = data?.splits ?? []

  const settle = async (id: string) => {
    setBusy(id)
    setMessage("")
    try {
      await apiAction(`/api/commissions/${id}`, "PATCH", { action: "settle" })
      setMessage("Split settled — linked wallets were credited.")
      reload()
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Unable to settle")
    } finally {
      setBusy("")
    }
  }

  const pendingGross = splits.filter((split) => split.status !== "settled").reduce((sum, split) => sum + split.grossEtb, 0)

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Splits" value={splits.length} />
        <StatCard label="Pending settlement" value={etb(pendingGross)} />
        <StatCard label="Settled" value={etb(splits.filter((s) => s.status === "settled").reduce((sum, s) => sum + s.grossEtb, 0))} />
      </div>
      {message && <p className="rounded-2xl border border-primary/15 bg-brandsoft/80 px-3.5 py-2.5 text-[12.5px] font-medium text-primary">{message}</p>}
      <StateRow loading={loading && !data} error={error} empty={!loading && splits.length === 0} onRetry={reload} />
      {splits.map((split) => (
        <PanelFrame
          action={
            <span className="flex items-center gap-2">
              <Badge tone={split.status === "settled" ? "green" : "gold"}>{split.status}</Badge>
              {canSettle && split.status !== "settled" && (
                <Btn disabled={busy === split.id} onClick={() => settle(split.id)}>
                  <CheckCircle2 className="h-4 w-4" /> Settle
                </Btn>
              )}
            </span>
          }
          key={split.id}
          title={`${split.propertyTitle} · ${etb(split.grossEtb)} commission`}
        >
          <p className="text-[11.5px] text-muted">
            Deal {split.dealId} · created {dateLabel(split.createdAt)}
            {split.settledAt ? ` · settled ${dateLabel(split.settledAt)}` : ""}
          </p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {split.entries.map((entry) => (
              <li className="flex items-center justify-between gap-2 rounded-2xl border border-line/80 bg-surface/50 px-3.5 py-2" key={entry.id}>
                <span className="min-w-0">
                  <span className="block truncate text-[12.5px] font-semibold">{entry.partyName}</span>
                  <span className="block text-[11px] capitalize text-muted">
                    {entry.role.replace(/_/g, " ")} · {entry.percent}%
                  </span>
                </span>
                <span className="text-right">
                  <span className="block text-[12.5px] font-bold">{etb(entry.amountEtb)}</span>
                  <Badge tone={entry.status === "settled" ? "green" : "grey"}>{entry.status}</Badge>
                  {(entry.paidEtb ?? 0) > 0 && entry.status !== "settled" && (
                    <span className="mt-1 block text-[10.5px] text-muted">{etb(entry.paidEtb ?? 0)} released</span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </PanelFrame>
      ))}
    </div>
  )
}

/* ------------------------------ reservations ------------------------------- */

interface Reservation {
  id: string
  propertyTitle: string
  unitLabel: string
  userId: string
  userName: string
  amountEtb: number
  status: string
  expiresAt?: string | null
  createdAt: string
}

export function ReservationsPanel({ admin }: { admin?: boolean }) {
  const { data, loading, error, reload } = useApi<{ reservations: Reservation[] }>("/api/reservations")
  const [message, setMessage] = useState("")
  const [contractId, setContractId] = useState("")
  const reservations = data?.reservations ?? []

  const act = async (id: string, action: string) => {
    setMessage("")
    setContractId("")
    try {
      const result = await apiAction<{ contract?: { id: string } }>(`/api/reservations/${id}`, "PATCH", { action })
      setContractId(result.contract?.id ?? "")
      setMessage(
        action === "convert"
          ? `Reservation converted. Contract ${result.contract?.id ?? ""} is ready to review.`
          : "Reservation cancelled.",
      )
      reload()
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Action failed")
    }
  }

  const statusTone = (status: string) => (status === "held" ? "gold" : status === "converted" ? "green" : status === "expired" ? "red" : "grey")

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Reservations" value={reservations.length} />
        <StatCard label="Held / active" value={reservations.filter((r) => ["held", "reserved"].includes(r.status)).length} />
        <StatCard label="Converted" value={reservations.filter((r) => r.status === "converted").length} />
      </div>
      {message && (
        <p className="flex flex-wrap items-center gap-2 rounded-2xl border border-primary/15 bg-brandsoft/80 px-3.5 py-2.5 text-[12.5px] font-medium text-primary">
          {message}
          {contractId && (
            <a className="font-bold underline underline-offset-2" href={`/contracts/${contractId}`}>
              Review contract
            </a>
          )}
        </p>
      )}
      <PanelFrame title="Unit & property holds">
        <StateRow loading={loading && !data} error={error} empty={!loading && reservations.length === 0} onRetry={reload} />
        {reservations.length > 0 && (
          <div className="ee-scroll overflow-x-auto rounded-2xl border border-line/80 bg-card">
            <table className="w-full min-w-[620px] border-collapse">
              <thead className="bg-surface/60">
                <tr>
                  <Th>Property</Th>
                  {admin && <Th>Buyer</Th>}
                  <Th>Deposit</Th>
                  <Th>Expires</Th>
                  <Th>Status</Th>
                  <Th />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {reservations.map((reservation) => (
                  <tr key={reservation.id}>
                    <Td>
                      <span className="font-semibold">{reservation.propertyTitle}</span>
                      <span className="block text-[11px] text-muted">{reservation.unitLabel}</span>
                    </Td>
                    {admin && <Td>{reservation.userName}</Td>}
                    <Td>{etb(reservation.amountEtb)}</Td>
                    <Td>{dateLabel(reservation.expiresAt)}</Td>
                    <Td>
                      <Badge tone={statusTone(reservation.status)}>{reservation.status}</Badge>
                    </Td>
                    <Td>
                      {reservation.status === "held" && (
                        <span className="flex gap-1.5">
                          <Btn onClick={() => act(reservation.id, "convert")}>Convert</Btn>
                          <Btn onClick={() => act(reservation.id, "cancel")} tone="outline">
                            Cancel
                          </Btn>
                        </span>
                      )}
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </PanelFrame>
    </div>
  )
}

/* ----------------------------- subscriptions ------------------------------- */

interface Subscription {
  id: string
  plan: string
  status: string
  priceEtb: number
  renewsAt: string
  userName?: string
}

interface Plan {
  plan: string
  name: string
  priceEtb: number
  listings: number
  leads: number
  features: readonly string[]
}

export function SubscriptionsPanel({ admin }: { admin?: boolean }) {
  const { data, loading, error, reload } = useApi<{ plans: Plan[]; subscriptions: Subscription[] }>("/api/subscriptions")
  const [message, setMessage] = useState("")
  const [busy, setBusy] = useState("")
  const subscriptions = data?.subscriptions ?? []
  const plans = data?.plans ?? []

  const activate = async (plan: string) => {
    setBusy(plan)
    setMessage("")
    try {
      await apiAction("/api/subscriptions", "POST", { plan })
      setMessage("Plan activated.")
      reload()
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Unable to activate plan")
    } finally {
      setBusy("")
    }
  }

  const cancel = async (id: string) => {
    setBusy(id)
    setMessage("")
    try {
      await apiAction("/api/subscriptions", "PATCH", { id })
      setMessage("Subscription cancelled.")
      reload()
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Unable to cancel")
    } finally {
      setBusy("")
    }
  }

  const active = subscriptions.find((item) => item.status === "active")

  return (
    <div className="space-y-4">
      {message && <p className="rounded-2xl border border-primary/15 bg-brandsoft/80 px-3.5 py-2.5 text-[12.5px] font-medium text-primary">{message}</p>}
      {!admin && (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {plans.map((plan) => {
            const isActive = active?.plan === plan.plan
            return (
              <div
                className={cn(
                  "ee-lift relative flex flex-col overflow-hidden rounded-3xl border bg-card p-5 shadow-soft",
                  isActive ? "border-gold/50 ring-1 ring-gold/30" : "border-line/80",
                )}
                key={plan.plan}
              >
                {isActive && (
                  <span className="absolute right-4 top-4">
                    <Badge tone="gold">Active</Badge>
                  </span>
                )}
                <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-muted">{plan.name}</p>
                <p className="mt-2 font-display text-[28px] font-extrabold leading-none tracking-tight">{etb(plan.priceEtb)}</p>
                <p className="mt-1 text-[11.5px] text-muted">per month</p>
                <ul className="mt-4 flex-1 space-y-2 text-[12px] text-foreground/85">
                  {plan.features.map((feature) => (
                    <li className="flex items-start gap-2" key={feature}>
                      <Check aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <Btn
                  className="mt-4 w-full"
                  disabled={busy === plan.plan || isActive}
                  onClick={() => activate(plan.plan)}
                  tone={isActive ? "outline" : "primary"}
                >
                  {isActive ? "Current plan" : "Choose plan"}
                </Btn>
              </div>
            )
          })}
        </div>
      )}
      <PanelFrame icon={<Sparkles className="h-4 w-4" />} title={admin ? "All subscriptions" : "My subscription"}>
        <StateRow loading={loading && !data} error={error} empty={!loading && subscriptions.length === 0} onRetry={reload} />
        {subscriptions.length > 0 && (
          <div className="ee-scroll overflow-x-auto rounded-2xl border border-line/80 bg-card">
            <table className="w-full min-w-[540px] border-collapse">
              <thead className="bg-surface/60">
                <tr>
                  {admin && <Th>User</Th>}
                  <Th>Plan</Th>
                  <Th>Price</Th>
                  <Th>Renews</Th>
                  <Th>Status</Th>
                  <Th />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {subscriptions.map((subscription) => (
                  <tr key={subscription.id}>
                    {admin && <Td>{subscription.userName}</Td>}
                    <Td className="capitalize font-semibold">{subscription.plan}</Td>
                    <Td>{etb(subscription.priceEtb)}</Td>
                    <Td>{dateLabel(subscription.renewsAt)}</Td>
                    <Td>
                      <Badge tone={subscription.status === "active" ? "green" : "grey"}>{subscription.status}</Badge>
                    </Td>
                    <Td>
                      {subscription.status === "active" && !admin && (
                        <Btn onClick={() => cancel(subscription.id)} tone="outline">
                          Cancel
                        </Btn>
                      )}
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </PanelFrame>
    </div>
  )
}

/* --------------------------------- boosts ---------------------------------- */

interface Boost {
  id: string
  propertyTitle: string
  tier: string
  days: number
  amountEtb: number
  status: string
  expiresAt: string
}

interface Tier {
  tier: string
  name: string
  pricePerDayEtb: number
  features: readonly string[]
}

export function BoostsPanel() {
  const { data: tiersData } = useApi<{ tiers: Tier[]; boosts: Boost[] }>("/api/boosts")
  const { data: propsData } = useApi<{ properties: Array<{ id: string; title: string }> }>("/api/properties?mine=1&status=all")
  const [propertyId, setPropertyId] = useState("")
  const [tier, setTier] = useState("premium")
  const [days, setDays] = useState("7")
  const [message, setMessage] = useState("")
  const [busy, setBusy] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    if (!tier) return
  }, [tier])

  const { data, loading, error, reload } = useApi<{ tiers: Tier[]; boosts: Boost[] }>(`/api/boosts?r=${refreshKey}`)
  const boosts = data?.boosts ?? tiersData?.boosts ?? []
  const tiers = data?.tiers ?? tiersData?.tiers ?? []
  const properties = propsData?.properties ?? []
  const tierDef = tiers.find((item) => item.tier === tier)
  const cost = tierDef ? tierDef.pricePerDayEtb * Number(days || 0) : 0

  const submit = async () => {
    setBusy(true)
    setMessage("")
    try {
      await apiAction("/api/boosts", "POST", { propertyId, tier, days: Number(days) })
      setMessage("Boost activated — your listing is now featured.")
      setRefreshKey((k) => k + 1)
      reload()
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Unable to create the boost")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-4">
      <PanelFrame icon={<Rocket className="h-4 w-4" />} title="Create a boost">
        <div className="grid gap-3 sm:grid-cols-4">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-[12px] font-semibold text-foreground" htmlFor="boost-property">
              Listing
            </label>
            <select className={inputCls} id="boost-property" onChange={(e) => setPropertyId(e.target.value)} value={propertyId}>
              <option value="">Choose a listing…</option>
              {properties.map((property) => (
                <option key={property.id} value={property.id}>
                  {property.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-[12px] font-semibold text-foreground" htmlFor="boost-tier">
              Tier
            </label>
            <select className={inputCls} id="boost-tier" onChange={(e) => setTier(e.target.value)} value={tier}>
              {tiers.map((item) => (
                <option key={item.tier} value={item.tier}>
                  {item.name} · {etb(item.pricePerDayEtb)}/day
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-[12px] font-semibold text-foreground" htmlFor="boost-days">
              Days
            </label>
            <input className={inputCls} id="boost-days" max={60} min={1} onChange={(e) => setDays(e.target.value)} type="number" value={days} />
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[12.5px] text-muted">Total cost: {etb(cost)}</p>
          <Btn disabled={busy || !propertyId || !Number(days)} onClick={submit}>
            <Rocket className="h-4 w-4" /> Activate boost
          </Btn>
        </div>
        {message && <p className="mt-2 rounded-2xl border border-primary/15 bg-brandsoft/80 px-3.5 py-2.5 text-[12.5px] font-medium text-primary">{message}</p>}
      </PanelFrame>
      <PanelFrame icon={<Rocket className="h-4 w-4" />} title="Active & past boosts">
        <StateRow loading={loading && !data && !tiersData} error={error} empty={!loading && boosts.length === 0} onRetry={reload} />
        {boosts.length > 0 && (
          <div className="ee-scroll overflow-x-auto rounded-2xl border border-line/80 bg-card">
            <table className="w-full min-w-[520px] border-collapse">
              <thead className="bg-surface/60">
                <tr>
                  <Th>Listing</Th>
                  <Th>Tier</Th>
                  <Th>Days</Th>
                  <Th>Cost</Th>
                  <Th>Expires</Th>
                  <Th>Status</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {boosts.map((boost) => (
                  <tr key={boost.id}>
                    <Td className="font-semibold">{boost.propertyTitle}</Td>
                    <Td className="capitalize">{boost.tier}</Td>
                    <Td>{boost.days}</Td>
                    <Td>{etb(boost.amountEtb)}</Td>
                    <Td>{dateLabel(boost.expiresAt)}</Td>
                    <Td>
                      <Badge tone={boost.status === "active" ? "green" : "grey"}>{boost.status}</Badge>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </PanelFrame>
    </div>
  )
}

/* --------------------------------- credits --------------------------------- */

const PACK_NAMES: Record<string, string> = { pack_25: "25 credits", pack_100: "100 credits", pack_300: "300 credits" }

export function CreditsPanel() {
  const { data, loading, error, reload } = useApi<{
    packs: Array<{ id: string; credits: number; priceEtb: number }>
    balance: number
    ledger: Array<{ id: string; delta: number; reason: string; createdAt: string }>
  }>("/api/credits")
  const [message, setMessage] = useState("")
  const [busy, setBusy] = useState("")

  const buy = async (packId: string) => {
    setBusy(packId)
    setMessage("")
    try {
      await apiAction("/api/credits", "POST", { packId })
      setMessage("Credits added to your account.")
      reload()
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Unable to buy credits")
    } finally {
      setBusy("")
    }
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          hint="1 credit unlocks 1 verified lead"
          icon={<Zap className="h-[18px] w-[18px]" />}
          label="Lead credits"
          tone="gold"
          value={data?.balance ?? 0}
        />
        {(data?.packs ?? []).slice(0, 2).map((pack) => (
          <div className="ee-lift flex flex-col justify-between rounded-3xl border border-line/80 bg-card p-5 shadow-soft" key={pack.id}>
            <div>
              <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-muted">{PACK_NAMES[pack.id] ?? `${pack.credits} credits`}</p>
              <p className="mt-2 font-display text-[26px] font-extrabold leading-none tracking-tight">{etb(pack.priceEtb)}</p>
            </div>
            <Btn className="mt-4" disabled={busy === pack.id} onClick={() => buy(pack.id)}>
              <CreditCard className="h-4 w-4" /> Buy pack
            </Btn>
          </div>
        ))}
      </div>
      {message && <p className="rounded-2xl border border-primary/15 bg-brandsoft/80 px-3.5 py-2.5 text-[12.5px] font-medium text-primary">{message}</p>}
      <PanelFrame icon={<Zap className="h-4 w-4" />} title="Credit ledger">
        <StateRow loading={loading && !data} error={error} empty={!loading && (data?.ledger.length ?? 0) === 0} onRetry={reload} />
        {(data?.ledger.length ?? 0) > 0 && (
          <ul className="divide-y divide-line">
            {data!.ledger.map((entry) => (
              <li className="flex items-center justify-between gap-2 py-2.5" key={entry.id}>
                <span>
                  <span className="block text-[12.5px] font-semibold">{entry.reason}</span>
                  <span className="block text-[11px] text-muted">{dateLabel(entry.createdAt)}</span>
                </span>
                <span className={entry.delta > 0 ? "text-[13px] font-bold text-ok" : "text-[13px] font-bold text-danger"}>
                  {entry.delta > 0 ? "+" : ""}
                  {entry.delta}
                </span>
              </li>
            ))}
          </ul>
        )}
      </PanelFrame>
    </div>
  )
}
