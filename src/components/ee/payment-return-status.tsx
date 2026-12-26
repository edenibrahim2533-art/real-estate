"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { CheckCircle2, Clock, ExternalLink, Loader2, ShieldAlert, XCircle } from "lucide-react"
import { Btn, etb, useApi } from "@/components/live/core"

interface PaymentIntentView {
  reference: string
  provider: string
  amountEtb: number
  status: "pending" | "paid" | "failed" | "cancelled" | "blocked"
  purpose: "general" | "wallet_topup"
  checkoutUrl: string | null
}

const cardClass = "rounded-3xl border border-line bg-card p-6 shadow-lift"
const linkButtonClass =
  "inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-[12.5px] font-bold text-cream transition hover:bg-deep"

function WalletLink({ label = "Back to wallet" }: { label?: string }) {
  return (
    <Link className={linkButtonClass} href="/customer/transactions">
      {label}
    </Link>
  )
}

export function PaymentReturnStatus({ reference }: { reference: string }) {
  const url = reference ? `/api/payments/${encodeURIComponent(reference)}` : null
  const [polling, setPolling] = useState(true)
  // Poll while the gateway is still deciding; the server re-checks Chapa's verify endpoint on each poll.
  const { data, error, loading: loadingStatus, reload } = useApi<{ intent: PaymentIntentView }>(url, {
    refreshMs: polling ? 4000 : undefined,
  })
  const intent = data?.intent

  useEffect(() => {
    if ((intent && intent.status !== "pending") || error) setPolling(false)
  }, [intent, error])

  const loading = !intent && !error && loadingStatus

  if (!reference) {
    return (
      <div className={cardClass}>
        <span aria-hidden="true" className="grid h-11 w-11 place-items-center rounded-2xl bg-goldsoft text-golddeep">
          <ShieldAlert className="h-5 w-5" />
        </span>
        <h1 className="mt-3 font-display text-[18px] font-bold text-foreground">No payment reference</h1>
        <p className="mt-1.5 text-[13px] leading-6 text-muted">
          This link is missing its payment reference. Open your wallet to see recent payments and their status.
        </p>
        <div className="mt-4">
          <WalletLink />
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div aria-live="polite" className={cardClass} role="status">
        <Loader2 aria-hidden="true" className="h-6 w-6 animate-spin text-primary" />
        <h1 className="mt-3 font-display text-[18px] font-bold text-foreground">Checking your payment…</h1>
        <p className="mt-1.5 text-[13px] leading-6 text-muted">We are confirming the result with Chapa. This usually takes a moment.</p>
      </div>
    )
  }

  if (!intent) {
    return (
      <div className={cardClass}>
        <span aria-hidden="true" className="grid h-11 w-11 place-items-center rounded-2xl bg-dangersoft text-danger">
          <XCircle className="h-5 w-5" />
        </span>
        <h1 className="mt-3 font-display text-[18px] font-bold text-foreground">We couldn&apos;t check this payment</h1>
        <p className="mt-1.5 text-[13px] leading-6 text-muted">{error || "The payment may belong to another account or no longer exist."}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Btn disabled={loadingStatus} onClick={reload}>
            Try again
          </Btn>
          <WalletLink />
        </div>
      </div>
    )
  }

  const referenceLine = <p className="mt-4 font-mono text-[11px] text-muted">Reference: {intent.reference}</p>

  if (intent.status === "paid") {
    return (
      <div aria-live="polite" className={cardClass} role="status">
        <span aria-hidden="true" className="grid h-11 w-11 place-items-center rounded-2xl bg-oksoft text-ok">
          <CheckCircle2 className="h-5 w-5" />
        </span>
        <h1 className="mt-3 font-display text-[18px] font-bold text-foreground">Payment confirmed</h1>
        <p className="mt-1.5 text-[13px] leading-6 text-muted">
          {intent.purpose === "wallet_topup"
            ? `${etb(intent.amountEtb)} was added to your wallet balance.`
            : `Chapa confirmed your payment of ${etb(intent.amountEtb)}.`}
        </p>
        {referenceLine}
        <div className="mt-4">
          <WalletLink label={intent.purpose === "wallet_topup" ? "View wallet" : "Back to wallet"} />
        </div>
      </div>
    )
  }

  if (intent.status === "pending") {
    return (
      <div aria-live="polite" className={cardClass} role="status">
        <span aria-hidden="true" className="grid h-11 w-11 place-items-center rounded-2xl bg-goldsoft text-golddeep">
          <Clock className="h-5 w-5" />
        </span>
        <h1 className="mt-3 font-display text-[18px] font-bold text-foreground">Waiting for Chapa to confirm</h1>
        <p className="mt-1.5 text-[13px] leading-6 text-muted">
          We have not received confirmation for {etb(intent.amountEtb)} yet. If you completed the payment, it usually arrives within a few
          seconds — this page checks again automatically.
        </p>
        {referenceLine}
        <div className="mt-4 flex flex-wrap gap-2">
          {intent.checkoutUrl && (
            <a className={linkButtonClass} href={intent.checkoutUrl} rel="noopener noreferrer" target="_blank">
              Return to Chapa checkout <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
            </a>
          )}
          <Link
            className="inline-flex items-center justify-center rounded-xl border border-line bg-card px-3.5 py-2 text-[12.5px] font-bold text-foreground transition hover:border-primary/40"
            href="/customer/transactions"
          >
            Back to wallet
          </Link>
        </div>
      </div>
    )
  }

  const copy =
    intent.status === "blocked"
      ? "The payment gateway is not connected yet, so this payment could not be started. Nothing was charged."
      : intent.status === "cancelled"
        ? "This payment was cancelled before it completed. Nothing was added to your wallet."
        : "Chapa did not complete this payment, so nothing was added to your wallet. You can start a new top-up from your wallet."

  return (
    <div aria-live="polite" className={cardClass} role="status">
      <span aria-hidden="true" className="grid h-11 w-11 place-items-center rounded-2xl bg-dangersoft text-danger">
        <XCircle className="h-5 w-5" />
      </span>
      <h1 className="mt-3 font-display text-[18px] font-bold text-foreground">
        {intent.status === "blocked" ? "Payment unavailable" : intent.status === "cancelled" ? "Payment cancelled" : "Payment not completed"}
      </h1>
      <p className="mt-1.5 text-[13px] leading-6 text-muted">{copy}</p>
      {referenceLine}
      <div className="mt-4">
        <WalletLink />
      </div>
    </div>
  )
}
