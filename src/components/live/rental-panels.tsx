"use client"

import { useState } from "react"
import { CalendarClock, CheckCircle2, FileText, RefreshCw, Wallet } from "lucide-react"
import { Badge, Btn, PanelFrame, StateRow, StatCard, Td, Th, apiAction, dateLabel, etb, useApi } from "./core"

interface LeasePayment {
  id: string
  period: string
  dueDate: string
  amountEtb: number
  kind: string
  status: string
  paidAt?: string | null
  method?: string | null
  receipt?: string | null
}

interface Lease {
  id: string
  propertyTitle: string
  unitLabel: string
  tenantName: string
  ownerName: string
  agentName?: string | null
  rentEtb: number
  depositEtb: number
  startDate: string
  endDate: string
  noticeDays: number
  renewalOption: string
  status: string
  payments?: LeasePayment[]
}

const statusTone = (status: string) =>
  status === "paid" || status === "active" || status === "renewed" ? "green" : status === "overdue" || status === "ended" ? "red" : "gold"

export function LeaseListPanel({ mode }: { mode: "tenant" | "agent" | "admin" | "owner" }) {
  const { data, loading, error, reload } = useApi<{ leases: Lease[] }>("/api/leases?include=payments")
  const [busy, setBusy] = useState("")
  const [message, setMessage] = useState("")

  const run = async (leaseId: string, body: Record<string, unknown>, okMessage: string) => {
    setBusy(leaseId)
    setMessage("")
    try {
      await apiAction(`/api/leases/${leaseId}`, "PATCH", body)
      setMessage(okMessage)
      reload()
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Action failed")
    } finally {
      setBusy("")
    }
  }

  const leases = data?.leases ?? []
  const totalMonthly = leases.filter((lease) => lease.status !== "ended").reduce((sum, lease) => sum + lease.rentEtb, 0)

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard icon={<FileText className="h-[18px] w-[18px]" />} label="Leases" value={leases.length} />
        <StatCard
          icon={<CheckCircle2 className="h-[18px] w-[18px]" />}
          label="Active"
          tone="blue"
          value={leases.filter((lease) => ["active", "expiring", "renewed"].includes(lease.status)).length}
        />
        <StatCard icon={<Wallet className="h-[18px] w-[18px]" />} label="Monthly rent" tone="gold" value={etb(totalMonthly)} />
      </div>
      <StateRow loading={loading && !data} error={error} empty={!loading && leases.length === 0} onRetry={reload} />
      {message && <p className="rounded-2xl border border-primary/15 bg-brandsoft/80 px-3.5 py-2.5 text-[12.5px] font-medium text-primary">{message}</p>}
      {leases.map((lease) => {
        const payments = lease.payments ?? []
        const paid = payments.filter((item) => item.status === "paid").length
        const next = payments.find((item) => item.status !== "paid")
        const progress = payments.length ? Math.round((paid / payments.length) * 100) : 0
        return (
          <PanelFrame
            action={<Badge tone={statusTone(lease.status)}>{lease.status}</Badge>}
            icon={<FileText className="h-4 w-4" />}
            key={lease.id}
            title={`${lease.propertyTitle} · ${lease.unitLabel}`}
          >
            <div className="grid gap-2 text-[12.5px] sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <p className="text-[11px] uppercase tracking-wide text-muted">Tenant</p>
                <p className="font-semibold">{lease.tenantName}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wide text-muted">Term</p>
                <p className="font-semibold">
                  {dateLabel(lease.startDate)} → {dateLabel(lease.endDate)}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wide text-muted">Monthly rent</p>
                <p className="font-semibold">{etb(lease.rentEtb)}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wide text-muted">Deposit</p>
                <p className="font-semibold">{etb(lease.depositEtb)}</p>
              </div>
            </div>

            <div className="mt-3">
              <div className="flex items-center justify-between text-[11.5px] text-muted">
                <span>
                  {paid} of {payments.length} instalments paid
                </span>
                <span>{progress}%</span>
              </div>
              <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-line/60">
                <div className="h-full rounded-full ee-bg-brand transition-[width] duration-500" style={{ width: `${progress}%` }} />
              </div>
            </div>

            {next && (
              <p className="mt-3 flex items-center gap-2 rounded-2xl border border-line/70 bg-surface/50 px-3.5 py-2.5 text-[12px] text-foreground/80">
                <CalendarClock className="h-4 w-4 text-primary" />
                Next {next.kind}: {etb(next.amountEtb)} due {dateLabel(next.dueDate)} ({next.status})
              </p>
            )}

            {payments.length > 0 && (
              <div className="mt-3 ee-scroll overflow-x-auto rounded-2xl border border-line/80 bg-card">
                <table className="w-full min-w-[480px] border-collapse">
                  <thead className="bg-surface/60">
                    <tr>
                      <Th>Period</Th>
                      <Th>Due</Th>
                      <Th>Amount</Th>
                      <Th>Status</Th>
                      <Th>Receipt</Th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {payments.slice(0, 8).map((payment) => (
                      <tr key={payment.id}>
                        <Td className="capitalize">
                          {payment.kind} · {payment.period}
                        </Td>
                        <Td>{dateLabel(payment.dueDate)}</Td>
                        <Td>{etb(payment.amountEtb)}</Td>
                        <Td>
                          <Badge tone={statusTone(payment.status)}>{payment.status}</Badge>
                        </Td>
                        <Td className="text-muted">{payment.receipt ?? "—"}</Td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="mt-3 flex flex-wrap gap-2">
              {mode === "tenant" && (
                <>
                  <Btn disabled={busy === lease.id || !next} onClick={() => run(lease.id, { action: "pay", method: "Telebirr" }, "Payment recorded.")}>
                    <CheckCircle2 className="h-4 w-4" /> Pay next instalment
                  </Btn>
                  <Btn disabled={busy === lease.id} onClick={() => run(lease.id, { action: "request_renewal" }, "Renewal request sent to the owner.")} tone="outline">
                    <RefreshCw className="h-4 w-4" /> Request renewal
                  </Btn>
                </>
              )}
              {(mode === "agent" || mode === "admin" || mode === "owner") && lease.status !== "ended" && (
                <>
                  <Btn disabled={busy === lease.id} onClick={() => run(lease.id, { action: "renew", months: 12 }, "Lease renewed for 12 months.")} tone="outline">
                    <RefreshCw className="h-4 w-4" /> Renew 12 months
                  </Btn>
                  <Btn disabled={busy === lease.id} onClick={() => run(lease.id, { action: "status", status: "ended" }, "Lease ended.")} tone="danger">
                    End lease
                  </Btn>
                </>
              )}
            </div>
            {lease.renewalOption && (
              <p className="mt-2 flex items-center gap-1.5 text-[11.5px] text-muted">
                <FileText className="h-3.5 w-3.5" /> {lease.renewalOption}
              </p>
            )}
          </PanelFrame>
        )
      })}
    </div>
  )
}

interface TenantPayment extends LeasePayment {
  leaseId: string
  propertyTitle: string
  unitLabel: string
}

export function PaymentsPanel() {
  const { data, loading, error, reload } = useApi<{ payments: TenantPayment[] }>("/api/leases/payments")
  const [busy, setBusy] = useState("")
  const [message, setMessage] = useState("")
  const payments = data?.payments ?? []
  const paidTotal = payments.filter((item) => item.status === "paid").reduce((sum, item) => sum + item.amountEtb, 0)
  const outstanding = payments.filter((item) => item.status !== "paid").reduce((sum, item) => sum + item.amountEtb, 0)

  const pay = async (leaseId: string) => {
    setBusy(leaseId)
    setMessage("")
    try {
      await apiAction(`/api/leases/${leaseId}`, "PATCH", { action: "pay", method: "Telebirr" })
      setMessage("Payment recorded — receipt issued.")
      reload()
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Payment failed")
    } finally {
      setBusy("")
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Paid to date" value={etb(paidTotal)} />
        <StatCard label="Outstanding" value={etb(outstanding)} />
        <StatCard label="Instalments" value={payments.length} />
      </div>
      {message && <p className="rounded-2xl border border-primary/15 bg-brandsoft/80 px-3.5 py-2.5 text-[12.5px] font-medium text-primary">{message}</p>}
      <PanelFrame title="Rent schedule & receipts">
        <StateRow loading={loading && !data} error={error} empty={!loading && payments.length === 0} onRetry={reload} />
        {payments.length > 0 && (
          <div className="ee-scroll overflow-x-auto rounded-2xl border border-line/80 bg-card">
            <table className="w-full min-w-[620px] border-collapse">
              <thead className="bg-surface/60">
                <tr>
                  <Th>Property</Th>
                  <Th>Period</Th>
                  <Th>Due</Th>
                  <Th>Amount</Th>
                  <Th>Status</Th>
                  <Th>Receipt</Th>
                  <Th />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {payments.map((payment) => (
                  <tr key={payment.id}>
                    <Td>
                      <span className="font-semibold">{payment.propertyTitle}</span>
                      <span className="block text-[11px] text-muted">{payment.unitLabel}</span>
                    </Td>
                    <Td className="capitalize">
                      {payment.kind} · {payment.period}
                    </Td>
                    <Td>{dateLabel(payment.dueDate)}</Td>
                    <Td>{etb(payment.amountEtb)}</Td>
                    <Td>
                      <Badge tone={statusTone(payment.status)}>{payment.status}</Badge>
                    </Td>
                    <Td className="text-muted">{payment.receipt ?? "—"}</Td>
                    <Td>
                      {payment.status !== "paid" && (
                        <Btn disabled={busy === payment.leaseId} onClick={() => pay(payment.leaseId)}>
                          Pay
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
