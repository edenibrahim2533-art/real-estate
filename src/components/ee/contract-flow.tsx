"use client"

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Bath,
  BedDouble,
  Building2,
  Check,
  ChevronDown,
  Clock,
  CreditCard,
  Download,
  Eraser,
  FileText,
  Landmark,
  Languages,
  Lock,
  Mail,
  MapPin,
  PenLine,
  Ruler,
  ShieldCheck,
  Smartphone,
  X,
} from "lucide-react"
import { Card, IconBox, Pill } from "@/components/ee/ui"
import { useMarketplace } from "@/context/marketplace-context"
import { DEMO_ACCOUNTS } from "@/lib/constants"
import type { ContractKind, ContractStatus, ContractView, PaymentMethod } from "@/lib/contract-store"
import { formatEthiopianDate, formatGregorianDate } from "@/lib/format"
import { cn } from "@/lib/utils"

const STEPS_BY_KIND: Record<ContractKind, string[]> = {
  sale: ["Review Contract", "Sign Contract", "Make Payment", "Completed"],
  lease: ["Review Lease", "Sign Lease", "Completed"],
  mandate: ["Review Mandate", "Sign Mandate", "Completed"],
  offer: ["Review Offer", "Sign Offer", "Completed"],
}

const KIND_META: Record<
  ContractKind,
  { label: string; party: { seller: string; buyer: string }; review: string; completedTitle: string }
> = {
  sale: {
    label: "Sale Agreement",
    party: { seller: "Seller", buyer: "Buyer" },
    review: "I have reviewed the sale agreement, title (Carta) and terms.",
    completedTitle: "Contract Completed Successfully",
  },
  lease: {
    label: "Lease Agreement",
    party: { seller: "Landlord", buyer: "Tenant" },
    review: "I have reviewed the lease agreement and its terms.",
    completedTitle: "Lease Agreement Signed Successfully",
  },
  mandate: {
    label: "Agency Mandate",
    party: { seller: "Owner", buyer: "Agent" },
    review: "I have reviewed the agency mandate and its terms.",
    completedTitle: "Agency Mandate Signed Successfully",
  },
  offer: {
    label: "Offer Agreement",
    party: { seller: "Seller", buyer: "Buyer" },
    review: "I have reviewed the offer agreement and its terms.",
    completedTitle: "Offer Agreement Signed Successfully",
  },
}

function stepNumberFor(kind: ContractKind, status: ContractStatus): number {
  if (kind === "sale") return { review: 1, signature: 2, payment: 3, completed: 4 }[status] ?? 1
  return { review: 1, signature: 2, payment: 3, completed: 3 }[status] ?? 1
}

const METHODS: { name: PaymentMethod; desc: string; icon: typeof Smartphone; chip: string }[] = [
  { name: "Telebirr", desc: "Pay instantly with Telebirr", icon: Smartphone, chip: "bg-[#1466b8]" },
  { name: "CBE Birr", desc: "Commercial Bank of Ethiopia", icon: Landmark, chip: "bg-[#6b3fa0]" },
  { name: "Bank Transfer", desc: "Pay via bank transfer (CBE, Dashen, Awash, etc.)", icon: Building2, chip: "bg-[#1f7a4d]" },
  { name: "Card", desc: "Pay with Visa or Mastercard", icon: CreditCard, chip: "bg-[#1c3f6e]" },
]

const etb = (value: number) => `ETB ${value.toLocaleString("en-US")}`

type OtpTicket = { masked: string; channel: "email" | "sms"; demoCode?: string; expiresAt: number }

export function ContractFlow({ initial }: { initial: ContractView }) {
  const { user, token, login } = useMarketplace()
  const [contract, setContract] = useState<ContractView>(initial)
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState("")

  const [reviewed, setReviewed] = useState(initial.status !== "review")
  const [sigMode, setSigMode] = useState<"drawn" | "otp">("drawn")
  const [consent, setConsent] = useState(false)
  const [hasInk, setHasInk] = useState(false)
  const [otpCode, setOtpCode] = useState("")
  const [otpTicket, setOtpTicket] = useState<OtpTicket | null>(null)
  const [method, setMethod] = useState<PaymentMethod>("Telebirr")

  const [authOpen, setAuthOpen] = useState(false)
  const [signingIn, setSigningIn] = useState(false)
  const [remaining, setRemaining] = useState<number | null>(null)

  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const drawingRef = useRef(false)
  const activeStepRef = useRef<HTMLLIElement | null>(null)

  const kind = contract.kind ?? "sale"
  const meta = KIND_META[kind]
  const steps = STEPS_BY_KIND[kind]
  const isSale = kind === "sale"
  const primaryDocId = contract.documents[0]?.id ?? "sale-agreement"
  const step = stepNumberFor(kind, contract.status)

  useEffect(() => {
    activeStepRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" })
  }, [step])
  const signed = Boolean(contract.signature)
  const paid = Boolean(contract.payment)
  const awaitingSignature = contract.status === "signature"
  const awaitingPayment = contract.status === "payment"

  useEffect(() => {
    if (contract.status !== "payment" || !contract.paymentDueAt) {
      setRemaining(null)
      return
    }
    const due = new Date(contract.paymentDueAt).getTime()
    const tick = () => setRemaining(Math.max(0, Math.floor((due - Date.now()) / 1000)))
    tick()
    const timer = window.setInterval(tick, 1000)
    return () => window.clearInterval(timer)
  }, [contract.status, contract.paymentDueAt])

  const validFor =
    remaining === null
      ? "24:00:00"
      : [Math.floor(remaining / 3600), Math.floor((remaining % 3600) / 60), remaining % 60]
          .map((part) => String(part).padStart(2, "0"))
          .join(":")

  const request = async (action: string, payload: Record<string, unknown> = {}) => {
    if (!user) {
      setAuthOpen(true)
      return null
    }
    setBusy(action)
    setError("")
    try {
      const response = await fetch(`/api/contracts/${contract.id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ action, ...payload }),
      })
      const body = await response.json().catch(() => ({}))
      if (response.status === 401) {
        setAuthOpen(true)
        throw new Error("Your session has expired. Sign in again to continue.")
      }
      if (!response.ok) throw new Error(body.error ?? "Something went wrong. Please try again.")
      return body
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Something went wrong. Please try again.")
      return null
    } finally {
      setBusy(null)
    }
  }

  const review = async () => {
    const body = await request("review")
    if (body?.contract) setContract(body.contract)
  }

  const sendOtp = async () => {
    const body = await request("otp")
    if (body?.ok) {
      const channel = body.delivery === "email" ? "email" : "sms"
      setOtpTicket({
        masked: channel === "email" ? body.emailMasked : body.phoneMasked,
        channel,
        demoCode: body.demoCode,
        expiresAt: body.expiresAt,
      })
      setOtpCode("")
    }
  }

  const sign = async () => {
    const payload: Record<string, unknown> = {
      method: sigMode,
      signerName: contract.buyerName,
      consent,
    }
    if (sigMode === "drawn") {
      const canvas = canvasRef.current
      if (!canvas || !hasInk) {
        setError("Draw your signature before signing the contract.")
        return
      }
      payload.image = canvas.toDataURL("image/png")
    } else {
      payload.code = otpCode
    }
    const body = await request("sign", payload)
    if (body?.contract) {
      setContract(body.contract)
      setOtpTicket(null)
    }
  }

  const pay = async () => {
    const body = await request("pay", { method })
    if (body?.contract) setContract(body.contract)
  }

  const demoLogin = async () => {
    const buyer = DEMO_ACCOUNTS.find((account) => account.role === "buyer")
    if (!buyer) return
    setSigningIn(true)
    const result = await login(buyer.email, buyer.password)
    setSigningIn(false)
    if (result.ok) {
      setAuthOpen(false)
      setError("")
    } else {
      setError(result.error ?? "Unable to sign in with the demo buyer account.")
    }
  }

  const download = async (docId: string) => {
    if (!user) {
      setAuthOpen(true)
      return
    }
    setBusy(`download-${docId}`)
    setError("")
    try {
      const response = await fetch(`/api/contracts/${contract.id}/document?doc=${docId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      })
      if (!response.ok) {
        const body = await response.json().catch(() => ({}))
        if (response.status === 401) setAuthOpen(true)
        throw new Error(body.error ?? "Unable to download this document.")
      }
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `${contract.id}-${docId}.pdf`
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
    } catch (downloadError) {
      setError(downloadError instanceof Error ? downloadError.message : "Unable to download this document.")
    } finally {
      setBusy(null)
    }
  }

  const prepareCanvas = (canvas: HTMLCanvasElement) => {
    const ratio = window.devicePixelRatio || 1
    const rect = canvas.getBoundingClientRect()
    const width = Math.max(1, Math.round(rect.width * ratio))
    const height = Math.max(1, Math.round(rect.height * ratio))
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    const context = canvas.getContext("2d")
    if (!context) return null
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    context.lineWidth = 2.2
    context.lineCap = "round"
    context.lineJoin = "round"
    context.strokeStyle = "#13241d"
    return context
  }

  const startStroke = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!awaitingSignature || sigMode !== "drawn") return
    const canvas = event.currentTarget
    const context = prepareCanvas(canvas)
    if (!context) return
    const rect = canvas.getBoundingClientRect()
    drawingRef.current = true
    try {
      canvas.setPointerCapture(event.pointerId)
    } catch {
      // pointer capture is unavailable for some input types; drawing still works while over the canvas
    }
    context.beginPath()
    context.moveTo(event.clientX - rect.left, event.clientY - rect.top)
    setHasInk(true)
  }

  const extendStroke = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return
    const canvas = event.currentTarget
    const context = canvas.getContext("2d")
    if (!context) return
    const rect = canvas.getBoundingClientRect()
    context.lineTo(event.clientX - rect.left, event.clientY - rect.top)
    context.stroke()
  }

  const endStroke = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    drawingRef.current = false
    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId)
      }
    } catch {
      // ignore capture release failures
    }
  }

  const clearSignature = () => {
    const canvas = canvasRef.current
    const context = canvas?.getContext("2d")
    if (canvas && context) context.clearRect(0, 0, canvas.width, canvas.height)
    setHasInk(false)
  }

  const canSign =
    awaitingSignature && consent && (sigMode === "drawn" ? hasInk : Boolean(otpTicket) && /^\d{6}$/.test(otpCode))

  const contractDate = formatGregorianDate(contract.contractDate)
  const completionDate = formatGregorianDate(contract.completionDate)
  const ethiopianContractDate = formatEthiopianDate(contract.contractDate)
  const ethiopianCompletionDate = formatEthiopianDate(contract.completionDate)
  const commission = contract.commission

  return (
    <div className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <Link className="inline-flex items-center gap-1.5 text-[12px] font-medium text-muted hover:text-primary" href="/contracts">
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back</span>
          <span aria-hidden="true">/</span>
          <span>Contracts</span>
          <span aria-hidden="true">/</span>
          <span className="text-foreground">Complete Contract</span>
        </Link>
        <div className="flex items-center gap-2.5 rounded-xl border border-ok/25 bg-oksoft px-3 py-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-card text-ok">
            <Lock className="h-4 w-4" />
          </span>
          <span className="leading-tight">
            <span className="block text-[12px] font-bold text-ok">Secure Transaction</span>
            <span className="block text-[10.5px] text-ok/80">Encrypted · Verified · Legally Valid</span>
          </span>
        </div>
      </div>

      <div>
        <h1 className="font-display text-[26px] font-extrabold leading-tight text-foreground sm:text-[31px]">
          Complete Electronic Contract
        </h1>
        <p className="mt-1 text-[13px] leading-6 text-muted">
          {isSale
            ? "Review, sign and make the payment to finalize your real estate transaction."
            : kind === "lease"
              ? "Review the lease agreement, sign it electronically and activate the tenancy."
              : "Review the agency mandate, sign it electronically and authorise your agent."}
        </p>
      </div>

      <ol className="no-scrollbar flex items-center gap-2 overflow-x-auto rounded-2xl border border-line bg-card px-4 py-3 shadow-card sm:gap-4 sm:px-6">
        {steps.map((label, index) => {
          const number = index + 1
          const done = step > number
          const active = step === number
          return (
            <li
              className="flex shrink-0 items-center gap-2 sm:flex-1 sm:gap-3"
              key={label}
              ref={active ? activeStepRef : undefined}
            >
              <span
                className={cn(
                  "grid h-8 w-8 shrink-0 place-items-center rounded-full text-[12px] font-bold",
                  done
                    ? "bg-ok text-white"
                    : active
                      ? "bg-primary text-cream"
                      : "border border-line bg-card text-muted"
                )}
              >
                {done ? <Check className="h-4 w-4" /> : number}
              </span>
              <span
                className={cn(
                  "whitespace-nowrap text-[11.5px] font-bold sm:text-[12.5px]",
                  done || active ? "text-foreground" : "text-muted"
                )}
              >
                {label}
              </span>
              {index < steps.length - 1 && (
                <span aria-hidden="true" className={cn("h-[2px] min-w-3 flex-1 rounded-full", done ? "bg-ok" : "bg-line")} />
              )}
            </li>
          )
        })}
      </ol>

      {error && (
        <p
          aria-live="polite"
          className="flex items-start gap-2 rounded-xl border border-danger/25 bg-dangersoft px-3 py-2 text-[12.5px] font-medium text-danger"
          role="alert"
        >
          <X className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {error}
        </p>
      )}

      <div className="grid min-w-0 gap-4 lg:grid-cols-2 xl:grid-cols-3">
        <Card className="flex min-w-0 flex-col">
          <header className="flex items-center gap-2.5 px-4 pb-3 pt-4">
            <IconBox className="h-9 w-9">
              <FileText className="h-4 w-4" />
            </IconBox>
            <h2 className="font-display text-[16.5px] font-extrabold text-foreground">Contract Summary</h2>
            <Pill className="ml-auto" tone="green">
              {meta.label}
            </Pill>
          </header>

          <div className="px-4">
            <div className="flex gap-3 rounded-xl border border-line bg-surface/60 p-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt={contract.title} className="h-16 w-24 shrink-0 rounded-lg object-cover" src={contract.image} />
              <div className="min-w-0">
                <p className="truncate font-display text-[13.5px] font-extrabold text-foreground">{contract.title}</p>
                <p className="mt-0.5 flex items-center gap-1 text-[11.5px] text-muted">
                  <MapPin className="h-3 w-3 shrink-0" /> {contract.location}
                </p>
                <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted">
                  <li className="flex items-center gap-1">
                    <BedDouble className="h-3.5 w-3.5" /> {contract.beds} Bed
                  </li>
                  <li className="flex items-center gap-1">
                    <Bath className="h-3.5 w-3.5" /> {contract.baths} Bath
                  </li>
                  <li className="flex items-center gap-1">
                    <Ruler className="h-3.5 w-3.5" /> {contract.areaSqm} m²
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <dl className="mt-3 px-4 text-[12px]">
            {[
              { label: "Contract No.", value: contract.id },
              { label: meta.party.seller, value: contract.seller },
              { label: meta.party.buyer, value: contract.buyerName },
              kind === "sale"
                ? { label: "Property Price", value: etb(contract.priceEtb) }
                : kind === "lease"
                  ? { label: "Monthly Rent", value: etb(contract.priceEtb) }
                  : { label: "Property Price", value: etb(contract.priceEtb) },
              kind === "sale"
                ? { label: "Reservation Paid", value: etb(contract.reservationEtb) }
                : kind === "lease"
                  ? { label: "Security Deposit", value: etb(contract.reservationEtb) }
                  : {
                      label: "Agency Fee",
                      value: `${(contract.meta as { commissionPct?: number } | undefined)?.commissionPct ?? contract.commission.listingAgentPct}% of sale price`,
                    },
            ].map((row) => (
              <div className="flex items-start justify-between gap-3 border-b border-line/70 py-2" key={row.label}>
                <dt className="text-muted">{row.label}</dt>
                <dd className="text-right font-bold text-foreground">{row.value}</dd>
              </div>
            ))}

            {isSale && (
              <div className="my-2 flex items-center justify-between gap-3 rounded-lg bg-goldsoft px-2.5 py-2">
                <dt className="text-[12px] font-bold text-goldink">Amount to Pay (Now)</dt>
                <dd className="font-display text-[14.5px] font-extrabold text-goldink">{etb(contract.amountDueEtb)}</dd>
              </div>
            )}

            <div className="flex items-start justify-between gap-3 border-b border-line/70 py-2">
              <dt className="text-muted">Payment Type</dt>
              <dd className="text-right font-bold text-foreground">{contract.paymentType}</dd>
            </div>
            <div className="flex items-start justify-between gap-3 border-b border-line/70 py-2">
              <dt className="text-muted">Contract Date</dt>
              <dd className="text-right font-bold text-foreground">
                {contractDate}
                <span className="amharic block text-[10.5px] font-medium text-muted">{ethiopianContractDate} ዓ.ም</span>
              </dd>
            </div>
            <div className="flex items-start justify-between gap-3 py-2">
              <dt className="text-muted">Completion Date</dt>
              <dd className="text-right font-bold text-foreground">
                {completionDate}
                <span className="amharic block text-[10.5px] font-medium text-muted">{ethiopianCompletionDate} ዓ.ም</span>
              </dd>
            </div>
          </dl>

          <details className="group mt-1 border-t border-line px-4 py-3" open>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-[12.5px] font-bold text-foreground">
              Included Documents ({contract.documents.length})
              <ChevronDown className="h-4 w-4 text-muted transition group-open:rotate-180" />
            </summary>
            <ul className="mt-2 space-y-1.5">
              {contract.documents.map((doc) => (
                <li className="flex items-center gap-2.5 rounded-lg px-1 py-1.5 hover:bg-surface/70" key={doc.id}>
                  <FileText className="h-5 w-5 shrink-0 text-danger" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12px] font-bold text-foreground">{doc.name}</span>
                    <span className="block text-[10.5px] text-muted">{doc.size}</span>
                  </span>
                  <a
                    aria-label={`Open ${doc.name} in English and Amharic (printable)`}
                    className="grid h-7 w-7 place-items-center rounded-lg text-primary hover:bg-brandsoft"
                    href={`/api/contracts/${contract.id}/document?doc=${doc.id}&format=html`}
                    rel="noopener noreferrer"
                    target="_blank"
                    title="Bilingual EN / አማርኛ printable version"
                  >
                    <Languages className="h-4 w-4" />
                  </a>
                  <button
                    aria-label={`Download ${doc.name}`}
                    className="grid h-7 w-7 place-items-center rounded-lg text-primary hover:bg-brandsoft disabled:opacity-50"
                    disabled={busy === `download-${doc.id}`}
                    onClick={() => void download(doc.id)}
                    type="button"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          </details>

          {contract.status === "review" && (
            <div className="mt-auto border-t border-line bg-surface/50 px-4 py-3">
              <label className="flex items-start gap-2 text-[11.5px] leading-5 text-foreground/85">
                <input
                  checked={reviewed}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
                  onChange={(event) => setReviewed(event.target.checked)}
                  type="checkbox"
                />
                <span>
                  {meta.review}
                  <span className="amharic mt-0.5 block text-muted">ስምምነቱንና ውሉን አነብቤ ተቀብያለሁ።</span>
                </span>
              </label>
              <button
                className="mt-2.5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-primary text-[12.5px] font-bold text-cream transition hover:bg-deep disabled:opacity-60"
                disabled={!reviewed || busy === "review"}
                onClick={() => void review()}
                type="button"
              >
                {busy === "review" ? "Saving…" : "Confirm & Continue"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </Card>

        <Card className="flex min-w-0 flex-col">
          <header className="flex items-start gap-2.5 px-4 pb-2 pt-4">
            <IconBox className="h-9 w-9">
              <PenLine className="h-4 w-4" />
            </IconBox>
            <div className="min-w-0">
              <h2 className="font-display text-[16.5px] font-extrabold text-foreground">Electronic Signature</h2>
              <p className="mt-0.5 text-[11.5px] leading-4 text-muted">Sign the contract digitally to proceed.</p>
            </div>
          </header>

          <div className="px-4">
            <div className="grid grid-cols-2 gap-1 rounded-xl border border-line bg-surface p-1" role="tablist">
              <button
                aria-selected={sigMode === "drawn"}
                className={cn(
                  "inline-flex h-9 items-center justify-center gap-2 rounded-lg text-[12px] font-bold transition disabled:opacity-60",
                  sigMode === "drawn" ? "bg-primary text-cream" : "text-foreground/75 hover:bg-card"
                )}
                disabled={signed}
                onClick={() => setSigMode("drawn")}
                role="tab"
                type="button"
              >
                <PenLine className="h-3.5 w-3.5" /> Draw Signature
              </button>
              <button
                aria-selected={sigMode === "otp"}
                className={cn(
                  "inline-flex h-9 items-center justify-center gap-2 rounded-lg text-[12px] font-bold transition disabled:opacity-60",
                  sigMode === "otp" ? "bg-primary text-cream" : "text-foreground/75 hover:bg-card"
                )}
                disabled={signed}
                onClick={() => setSigMode("otp")}
                role="tab"
                type="button"
              >
                <Smartphone className="h-3.5 w-3.5" /> OTP Verification
              </button>
            </div>

            {signed && contract.signature ? (
              <div className="mt-3 rounded-xl border border-line bg-cream p-3 text-deep">
                {contract.signature.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img alt={`Signature of ${contract.signature.signerName}`} className="h-24 w-full object-contain" src={contract.signature.image} />
                ) : (
                  <p className="grid h-24 place-items-center font-serif text-[30px] italic text-deep">
                    {contract.signature.signerName}
                  </p>
                )}
                <p className="mt-1 text-center text-[10.5px] text-deep/65">
                  Signed {new Date(contract.signature.signedAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })} ·{" "}
                  {contract.signature.method === "drawn" ? "Drawn signature" : "Phone OTP"}
                </p>
              </div>
            ) : sigMode === "drawn" ? (
              <div className="relative mt-3 rounded-xl border border-line bg-cream">
                <canvas
                  aria-label="Draw your signature"
                  className="h-[128px] w-full cursor-crosshair touch-none rounded-xl"
                  onPointerCancel={endStroke}
                  onPointerDown={startStroke}
                  onPointerMove={extendStroke}
                  onPointerUp={endStroke}
                  ref={canvasRef}
                  role="img"
                />
                {!hasInk && (
                  <span className="pointer-events-none absolute inset-0 grid place-items-center font-serif text-[26px] italic text-deep/40">
                    Sign here
                  </span>
                )}
                <button
                  className="absolute bottom-2 right-2 inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-card px-2.5 text-[11.5px] font-semibold text-foreground/80 hover:border-primary/40 disabled:opacity-50"
                  disabled={!hasInk || !awaitingSignature}
                  onClick={clearSignature}
                  type="button"
                >
                  <Eraser className="h-3.5 w-3.5" /> Clear
                </button>
              </div>
            ) : (
              <div className="mt-3 rounded-xl border border-line bg-card p-3">
                {otpTicket ? (
                  <div className="space-y-2">
                    <p className="text-[11.5px] text-muted">
                      One-time code sent by {otpTicket.channel === "email" ? "email" : "SMS"} to{" "}
                      <span className="font-bold text-foreground">{otpTicket.masked}</span>
                    </p>
                    {otpTicket.demoCode && (
                      <div className="rounded-lg border border-dashed border-gold/60 bg-goldsoft px-2.5 py-2 text-[11px] leading-4 text-goldink">
                        Demo delivery — no SMS or email provider is connected in this environment. Use code{" "}
                        <span className="font-display text-[13px] font-extrabold tracking-[0.2em]">{otpTicket.demoCode}</span>
                      </div>
                    )}
                    <label className="block">
                      <span className="mb-1 block text-[11.5px] font-semibold text-foreground">6-digit code</span>
                      <input
                        autoComplete="one-time-code"
                        className="h-11 w-full rounded-xl border border-line bg-card px-3 text-center font-display text-[18px] font-extrabold tracking-[0.35em] text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
                        inputMode="numeric"
                        maxLength={6}
                        onChange={(event) => setOtpCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                        placeholder="••••••"
                        value={otpCode}
                      />
                    </label>
                  </div>
                ) : (
                  <p className="text-[11.5px] leading-5 text-muted">
                    Send a one-time code by email or SMS to the contact on this contract, then enter it to sign. The code
                    expires after 5 minutes.
                  </p>
                )}
                <button
                  className="mt-2.5 inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-line text-[12px] font-bold text-primary hover:bg-brandsoft disabled:opacity-60"
                  disabled={!awaitingSignature || busy === "otp"}
                  onClick={() => void sendOtp()}
                  type="button"
                >
                  {otpTicket?.channel === "email" ? <Mail className="h-3.5 w-3.5" /> : <Smartphone className="h-3.5 w-3.5" />}
                  {busy === "otp" ? "Sending…" : otpTicket ? "Resend code" : "Send code"}
                </button>
              </div>
            )}
          </div>

          <div className="mt-3 flex items-center gap-3 px-4">
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-[13.5px] font-extrabold text-foreground">{contract.buyerName}</p>
              <p className="text-[11px] text-muted">{meta.party.buyer}</p>
            </div>
            {signed && (
              <span className="grid h-7 w-7 place-items-center rounded-full bg-ok text-white">
                <Check className="h-4 w-4" />
              </span>
            )}
          </div>

          <ul className="mx-4 mt-3 space-y-2 rounded-xl bg-brandsoft p-3">
            <li className="flex items-center gap-2.5 text-[12px] font-semibold text-foreground">
              <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-ok text-white">
                <Check className="h-3 w-3" />
              </span>
              <span className="min-w-0 flex-1">
                Identity Verified ({contract.buyerIdType})
                <span className="amharic block text-[10.5px] font-medium text-muted">ማንነት ተረጋግጧል</span>
              </span>
              <ShieldCheck className="h-4 w-4 shrink-0 text-ok" />
            </li>
            <li className="flex items-center gap-2.5 text-[12px] font-semibold text-foreground">
              <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-ok text-white">
                <Check className="h-3 w-3" />
              </span>
              <span className="min-w-0 flex-1">Phone Verified ({contract.buyerPhone})</span>
              <Smartphone className="h-4 w-4 shrink-0 text-ok" />
            </li>
            <li
              className={cn(
                "flex items-center gap-2.5 text-[12px] font-semibold",
                signed ? "text-foreground" : "text-muted"
              )}
            >
              <span
                className={cn(
                  "grid h-5 w-5 shrink-0 place-items-center rounded-full",
                  signed ? "bg-ok text-white" : "border border-line bg-card text-muted"
                )}
              >
                {signed ? <Check className="h-3 w-3" /> : <PenLine className="h-3 w-3" />}
              </span>
              <span className="min-w-0 flex-1">Contract Signed Digitally</span>
              <PenLine className="h-4 w-4 shrink-0 text-ok" />
            </li>
          </ul>

          {awaitingSignature && (
            <div className="mt-auto px-4 pb-4 pt-3">
              <label className="flex items-start gap-2 text-[11.5px] leading-5 text-foreground/85">
                <input
                  checked={consent}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
                  onChange={(event) => setConsent(event.target.checked)}
                  type="checkbox"
                />
                <span>
                  {"I agree to sign this contract electronically."}
                  <span className="amharic mt-0.5 block text-muted">በኤሌክትሮኒክ መንገድ ይህን ውል ለመፈረም እስማማለሁ።</span>
                </span>
              </label>
              <button
                className="mt-2.5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-[13px] font-bold text-cream transition hover:bg-deep disabled:opacity-50"
                disabled={!canSign || busy === "sign"}
                onClick={() => void sign()}
                type="button"
              >
                <PenLine className="h-4 w-4" />
                {busy === "sign" ? "Signing…" : "Sign Contract"}
              </button>
            </div>
          )}
        </Card>

        {!isSale && (
          <Card className="flex min-w-0 flex-col">
            <header className="flex items-start gap-2.5 px-4 pb-2 pt-4">
              <IconBox className="h-9 w-9" tone="gold">
                <FileText className="h-4 w-4" />
              </IconBox>
              <div className="min-w-0">
                <h2 className="font-display text-[16.5px] font-extrabold text-foreground">Completion</h2>
                <p className="mt-0.5 text-[11.5px] leading-4 text-muted">
                  {kind === "lease" ? "The lease starts once both parties have signed." : "Signing activates the agent's assignment on this property."}
                </p>
              </div>
            </header>
            <div className="px-4 text-[12px] leading-5 text-muted">
              {kind === "lease"
                ? "Rent and the security deposit stay on the lease payment schedule — nothing is paid inside this agreement."
                : "The agency fee is settled from the sale proceeds when the sale completes. No payment is needed to sign the mandate."}
            </div>
            <div className="mt-auto px-4 pb-4 pt-3">
              <p className="rounded-xl bg-brandsoft px-3 py-2.5 text-[11.5px] leading-5 text-foreground/80">
                {contract.status === "completed"
                  ? "All signatures are in. Download the signed copy from the summary card."
                  : "No payment is required in this step. Sign to activate the agreement."}
              </p>
            </div>
          </Card>
        )}

        {isSale && (
        <Card className="flex min-w-0 flex-col">
          <header className="flex items-start gap-2.5 px-4 pb-2 pt-4">
            <IconBox className="h-9 w-9" tone="gold">
              <CreditCard className="h-4 w-4" />
            </IconBox>
            <div className="min-w-0">
              <h2 className="font-display text-[16.5px] font-extrabold text-foreground">Make Payment</h2>
              <p className="mt-0.5 text-[11.5px] leading-4 text-muted">
                Pay the remaining amount to complete the contract.
              </p>
            </div>
          </header>

          <div className="px-4">
            <div className="grid grid-cols-2 gap-2">
              <div className="min-w-0 rounded-xl bg-goldsoft px-3 py-2.5">
                <p className="text-[10.5px] font-semibold text-goldink">Amount to Pay</p>
                <p className="font-display text-[17px] font-extrabold leading-tight text-goldink">{etb(contract.amountDueEtb)}</p>
              </div>
              <div className="flex min-w-0 items-center gap-2 rounded-xl border border-line px-2.5 py-2.5">
                <Clock className="h-4 w-4 shrink-0 text-golddeep" />
                <div className="min-w-0">
                  <p className="text-[10.5px] text-muted">{paid ? "Payment" : "Valid for"}</p>
                  <p className="font-display text-[14px] font-extrabold tabular-nums text-foreground">
                    {paid ? "Received" : validFor}
                  </p>
                </div>
              </div>
            </div>

            <fieldset className="mt-3" disabled={!awaitingPayment || paid}>
              <legend className="text-[12.5px] font-bold text-foreground">Choose Payment Method</legend>
              <div className="mt-2 space-y-2">
                {METHODS.map((item) => {
                  const Icon = item.icon
                  const selected = method === item.name
                  return (
                    <label
                      className={cn(
                        "flex cursor-pointer items-center gap-2.5 rounded-xl border px-2.5 py-2 transition",
                        selected ? "border-ok/50 bg-brandsoft" : "border-line bg-card hover:border-primary/30",
                        !awaitingPayment && "cursor-not-allowed opacity-70"
                      )}
                      key={item.name}
                    >
                      <input
                        checked={selected}
                        className="sr-only"
                        name="payment-method"
                        onChange={() => setMethod(item.name)}
                        type="radio"
                        value={item.name}
                      />
                      <span
                        aria-hidden="true"
                        className={cn(
                          "grid h-4 w-4 shrink-0 place-items-center rounded-full border",
                          selected ? "border-ok" : "border-line"
                        )}
                      >
                        {selected && <span className="h-2 w-2 rounded-full bg-ok" />}
                      </span>
                      <span className={cn("grid h-7 w-9 shrink-0 place-items-center rounded-md text-white", item.chip)}>
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[12.5px] font-bold leading-tight text-foreground">{item.name}</span>
                        <span className="block text-[10.5px] leading-4 text-muted">{item.desc}</span>
                      </span>
                      {item.name === "Telebirr" && (
                        <Pill className="shrink-0" tone="green">
                          Recommended
                        </Pill>
                      )}
                    </label>
                  )
                })}
              </div>
            </fieldset>
          </div>

          <div className="mt-auto px-4 pb-4 pt-3">
            <button
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary text-[13px] font-bold text-cream transition hover:bg-deep disabled:opacity-50"
              disabled={!awaitingPayment || busy === "pay"}
              onClick={() => void pay()}
              type="button"
            >
              {paid ? (
                <>
                  <Check className="h-4 w-4" /> Paid · {contract.payment?.reference}
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  {busy === "pay" ? "Processing payment…" : `Pay ${etb(contract.amountDueEtb)} Now`}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
            <p className="mt-2 text-center text-[10.5px] leading-4 text-muted">
              {awaitingSignature
                ? "Sign the contract to unlock payment."
                : awaitingPayment
                  ? "Sandbox payment adapter — no real funds move. Live gateway callbacks are verified server-side before release."
                  : "Payment is recorded against this contract once it is signed."}
            </p>
          </div>
        </Card>
        )}
      </div>

      {contract.status === "completed" && (contract.payment || !isSale) && (
        <section className="overflow-hidden rounded-2xl border border-ok/25 bg-gradient-to-r from-oksoft via-oksoft/70 to-card p-4 shadow-card sm:p-5">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center">
            <div className="flex min-w-0 flex-1 items-start gap-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-ok text-white">
                <BadgeCheck className="h-7 w-7" />
              </span>
              <div className="min-w-0">
                <h2 className="font-display text-[19px] font-extrabold text-foreground sm:text-[21px]">
                  {meta.completedTitle}
                </h2>
                <p className="mt-0.5 text-[12.5px] leading-5 text-foreground/70">
                  {isSale
                    ? "Your contract has been signed and the payment has been received."
                    : kind === "lease"
                      ? "The lease agreement has been signed and is now active."
                      : "The agency mandate has been signed and the agent is authorised to market this property."}
                </p>
                <ul className="mt-2.5 flex flex-wrap gap-1.5">
                  {(isSale ? ["Contract Signed", "Payment Received", "Legally Valid"] : ["Contract Signed", "Now Active", "Legally Valid"]).map(
                    (item) => (
                      <li key={item}>
                        <Pill icon={<Check className="h-3 w-3" />} tone="green">
                          {item}
                        </Pill>
                      </li>
                    ),
                  )}
                </ul>
                {isSale && (
                  <p className="mt-2 text-[11px] leading-4 text-muted">
                    Four-party commission split on {etb(contract.priceEtb)}: owner {commission.ownerPct}% · listing agent{" "}
                    {commission.listingAgentPct}% · buyer agent {commission.buyerAgentPct}% · platform {commission.platformPct}%.
                    The split has been settled to the owner and agent wallets.
                  </p>
                )}
              </div>
            </div>

            <div className="hidden w-px self-stretch bg-ok/20 lg:block" />

            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="flex min-w-0 items-center gap-2.5 rounded-xl border border-line bg-card px-3 py-2.5">
                <FileText className="h-6 w-6 shrink-0 text-danger" />
                <div className="min-w-0">
                  <p className="truncate text-[12px] font-bold text-foreground">{contract.id} (Signed)</p>
                  <p className="text-[10.5px] text-muted">
                    {contract.payment
                      ? `PDF · ${contract.payment.method} · ${contract.payment.reference}`
                      : `PDF · ${meta.label} · signed electronically`}
                  </p>
                </div>
              </div>
              <button
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream transition hover:bg-deep disabled:opacity-60"
                disabled={busy === `download-${primaryDocId}`}
                onClick={() => void download(primaryDocId)}
                type="button"
              >
                <Download className="h-4 w-4" />
                {busy === `download-${primaryDocId}` ? "Preparing…" : "Download Signed Contract"}
              </button>
            </div>
          </div>
        </section>
      )}

      {authOpen && (
        <div
          className="fixed inset-0 z-[80] grid place-items-center bg-forest/60 p-4 backdrop-blur-sm"
          onClick={() => setAuthOpen(false)}
        >
          <div
            aria-labelledby="contract-auth-title"
            aria-modal="true"
            className="w-full max-w-md rounded-2xl border border-line bg-card p-5 shadow-lift"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-[18px] font-extrabold text-foreground" id="contract-auth-title">
                  Sign in to continue
                </h2>
                <p className="mt-1 text-[12.5px] leading-5 text-muted">
                  Only {contract.buyerName}, the {meta.party.buyer.toLowerCase()} named on this contract, can review and sign
                  it{isSale ? " and pay it" : ""}.
                </p>
              </div>
              <button
                aria-label="Close dialog"
                className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-surface"
                onClick={() => setAuthOpen(false)}
                type="button"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 grid gap-2">
              <Link
                className="inline-flex h-11 items-center justify-center rounded-xl bg-primary text-[13px] font-bold text-cream"
                href={`/login?next=/contracts/${contract.id}`}
              >
                Sign in
              </Link>
              <button
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line text-[13px] font-bold text-foreground hover:border-primary/40 disabled:opacity-60"
                disabled={signingIn}
                onClick={() => void demoLogin()}
                type="button"
              >
                <ShieldCheck className="h-4 w-4 text-primary" />
                {signingIn ? "Signing in…" : "Continue as demo buyer"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
