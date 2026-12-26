"use client"

import { useEffect, useState, type ReactNode } from "react"
import Link from "next/link"
import {
  BadgeCheck,
  CalendarDays,
  Check,
  Clock,
  Handshake,
  Heart,
  MessageCircle,
  Phone,
  Send,
  Share2,
  ShieldCheck,
  Star,
  Video,
  X,
} from "lucide-react"
import { Card, inputClass } from "@/components/ee/ui"
import { useMarketplace } from "@/context/marketplace-context"
import { apiSend } from "@/lib/api"
import { etb } from "@/lib/ee-data"
import type { AgentProfile } from "@/lib/property-details"
import { cn } from "@/lib/utils"

type DialogMode = "call" | "chat" | "viewing" | "virtual" | "inquiry" | "offer"

const DIALOG_TITLES: Record<DialogMode, string> = {
  call: "Masked call",
  chat: "Secure chat",
  viewing: "Book a viewing",
  virtual: "Request a live video tour",
  inquiry: "Submit an inquiry",
  offer: "Make an offer",
}

const TIME_SLOTS = [
  "09:00 – 10:00",
  "10:30 – 11:30",
  "12:00 – 13:00",
  "14:00 – 15:00",
  "15:30 – 16:30",
  "17:00 – 18:00",
]

const FINANCING_OPTIONS = [
  { value: "cash", label: "Cash" },
  { value: "mortgage", label: "Bank mortgage" },
  { value: "installment", label: "Developer installment plan" },
] as const

interface AgentPanelProps {
  propertyId: string
  propertyTitle: string
  price: number
  purpose: "sale" | "rent"
  agents: AgentProfile[]
  sharePath: string
}

export function AgentPanel({ propertyId, propertyTitle, price, purpose, agents, sharePath }: AgentPanelProps) {
  const { isFavorite, toggleFavorite } = useMarketplace()
  const [activeAgentId, setActiveAgentId] = useState(agents[0]?.id ?? "")
  const [dialog, setDialog] = useState<DialogMode | null>(null)
  const [copied, setCopied] = useState(false)
  const active = agents.find((agent) => agent.id === activeAgentId) ?? agents[0]
  const saved = isFavorite(propertyId)

  useEffect(() => {
    if (!dialog) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDialog(null)
    }
    document.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener("keydown", onKey)
    }
  }, [dialog])

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 2200)
    return () => window.clearTimeout(timer)
  }, [copied])

  if (!active) return null

  const shareProperty = async () => {
    const url = `${window.location.origin}${sharePath}`
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: propertyTitle, url })
        return
      } catch (error) {
        if ((error as DOMException).name === "AbortError") return
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  const closeDialog = () => setDialog(null)

  return (
    <>
      <Card className="p-4 sm:p-5">
        {agents.length > 1 && (
          <div
            aria-label="Listing agents"
            className="mb-4 flex gap-1.5 rounded-xl bg-surface p-1"
            role="tablist"
          >
            {agents.map((agent) => {
              const selected = agent.id === active.id
              return (
                <button
                  aria-selected={selected}
                  className={cn(
                    "flex flex-1 items-center justify-center gap-2 rounded-lg px-2 py-2 text-[12px] font-semibold transition",
                    selected ? "bg-card text-foreground shadow-card" : "text-muted hover:text-foreground"
                  )}
                  key={agent.id}
                  onClick={() => setActiveAgentId(agent.id)}
                  role="tab"
                  type="button"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img alt="" className="h-5 w-5 rounded-full object-cover" src={agent.avatar} />
                  <span className="truncate">{agent.name}</span>
                </button>
              )
            })}
          </div>
        )}

        <div className="flex items-center gap-3.5">
          <div className="relative shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt={`${active.name}, ${active.title}`}
              className="h-[74px] w-[74px] rounded-full object-cover ring-4 ring-brandsoft"
              src={active.avatar}
            />
            <span
              aria-label={active.available ? "Available now" : "Currently away"}
              className={cn(
                "absolute bottom-1 right-1 h-4 w-4 rounded-full border-2 border-card",
                active.available ? "bg-ok" : "bg-warn"
              )}
              role="img"
              title={active.available ? "Available now" : "Currently away"}
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 font-display text-[18px] font-extrabold leading-tight text-foreground">
              <span className="truncate">{active.name}</span>
              {active.verified && <BadgeCheck aria-label="Verified agent" className="h-[18px] w-[18px] shrink-0 text-ok" />}
            </p>
            <p className="mt-0.5 text-[12px] text-muted">
              {active.title} · {active.agency}
            </p>
            <p className="mt-1 flex items-center gap-1 text-[12.5px] font-semibold text-golddeep">
              <Star aria-hidden="true" className="h-3.5 w-3.5 fill-gold text-gold" /> {active.rating}
              <span className="font-normal text-muted">({active.reviews} reviews)</span>
            </p>
          </div>
        </div>

        <div className="mt-3 flex items-start gap-2 rounded-xl bg-surface/70 px-3 py-2.5 text-[12px]">
          <Clock aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <div className="min-w-0">
            <p className={cn("font-semibold", active.available ? "text-ok" : "text-warn")}>
              {active.available ? "Available now" : "Currently away"}
            </p>
            <p className="text-muted">{active.availabilityNote}</p>
          </div>
        </div>

        <div className="mt-3.5 grid grid-cols-2 gap-2.5">
          <button
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary text-[13.5px] font-bold text-cream transition hover:bg-deep"
            onClick={() => setDialog("call")}
            type="button"
          >
            <Phone aria-hidden="true" className="h-4 w-4" /> Call
          </button>
          <button
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-primary/40 bg-card text-[13.5px] font-bold text-primary transition hover:bg-brandsoft"
            onClick={() => setDialog("chat")}
            type="button"
          >
            <MessageCircle aria-hidden="true" className="h-4 w-4" /> Chat
          </button>
        </div>

        <button
          className="mt-2.5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gold text-[13.5px] font-bold text-deep transition hover:bg-[#e2b053]"
          onClick={() => setDialog("viewing")}
          type="button"
        >
          <CalendarDays aria-hidden="true" className="h-4 w-4" /> Book a Viewing
        </button>

        <div className="mt-2.5 grid grid-cols-2 gap-2">
          <button
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-line bg-card text-[12px] font-semibold text-foreground transition hover:border-primary/40"
            onClick={() => setDialog("virtual")}
            type="button"
          >
            <Video aria-hidden="true" className="h-4 w-4 text-primary" /> Live Video Tour
          </button>
          <button
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-line bg-card text-[12px] font-semibold text-foreground transition hover:border-primary/40"
            onClick={() => setDialog("inquiry")}
            type="button"
          >
            <MessageCircle aria-hidden="true" className="h-4 w-4 text-primary" /> Submit Inquiry
          </button>
          <button
            className="col-span-2 inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-line bg-card text-[12px] font-semibold text-foreground transition hover:border-primary/40"
            onClick={() => setDialog("offer")}
            type="button"
          >
            <Handshake aria-hidden="true" className="h-4 w-4 text-primary" />
            {purpose === "rent" ? "Submit a Rental Offer" : "Make an Offer"}
          </button>
        </div>

        <div className="mt-2.5 grid grid-cols-2 gap-2">
          <button
            aria-pressed={saved}
            className={cn(
              "inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border text-[12px] font-semibold transition",
              saved ? "border-danger/30 bg-dangersoft text-danger" : "border-line bg-card text-foreground hover:border-primary/40"
            )}
            onClick={() => toggleFavorite(propertyId)}
            type="button"
          >
            <Heart aria-hidden="true" className={cn("h-4 w-4", saved && "fill-danger text-danger")} />
            {saved ? "Saved" : "Save"}
          </button>
          <button
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-line bg-card text-[12px] font-semibold text-foreground transition hover:border-primary/40"
            onClick={() => void shareProperty()}
            type="button"
          >
            {copied ? <Check aria-hidden="true" className="h-4 w-4 text-ok" /> : <Share2 aria-hidden="true" className="h-4 w-4" />}
            {copied ? "Link copied" : "Share"}
          </button>
        </div>

        <p className="mt-3 flex items-start gap-1.5 text-[11.5px] leading-5 text-muted">
          <ShieldCheck aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ok" />
          Calls and chats are routed through EthioEstate&apos;s masked line. Your personal number stays private until
          you choose to share it.
        </p>
      </Card>

      <div className="fixed inset-x-0 bottom-0 z-[55] border-t border-line bg-card/95 px-3 pb-[max(env(safe-area-inset-bottom),0.6rem)] pt-2.5 shadow-[0_-10px_30px_-24px_rgba(16,38,29,0.55)] backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-2xl items-center gap-2">
          <button
            aria-label={`Call ${active.name}`}
            className="grid h-12 w-12 place-items-center rounded-xl border border-line text-primary"
            onClick={() => setDialog("call")}
            type="button"
          >
            <Phone aria-hidden="true" className="h-[18px] w-[18px]" />
          </button>
          <button
            aria-label={`Chat with ${active.name}`}
            className="grid h-12 w-12 place-items-center rounded-xl border border-line text-primary"
            onClick={() => setDialog("chat")}
            type="button"
          >
            <MessageCircle aria-hidden="true" className="h-[18px] w-[18px]" />
          </button>
          <button
            className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-gold text-[13.5px] font-bold text-deep"
            onClick={() => setDialog("viewing")}
            type="button"
          >
            <CalendarDays aria-hidden="true" className="h-4 w-4" /> Book a Viewing
          </button>
        </div>
      </div>

      {dialog && (
        <div
          className="fixed inset-0 z-[90] grid place-items-end bg-forest/60 backdrop-blur-sm sm:place-items-center sm:p-4"
          onClick={closeDialog}
        >
          <div
            aria-labelledby="agent-dialog-title"
            aria-modal="true"
            className="max-h-[92dvh] w-full overflow-y-auto rounded-t-2xl border border-line bg-card p-5 shadow-lift sm:max-w-md sm:rounded-2xl"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="font-display text-[18px] font-extrabold text-foreground" id="agent-dialog-title">
                  {DIALOG_TITLES[dialog]}
                </h2>
                <p className="mt-0.5 truncate text-[12.5px] text-muted">
                  {propertyTitle} · {active.name}
                </p>
              </div>
              <button
                aria-label="Close dialog"
                className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted transition hover:bg-surface hover:text-foreground"
                onClick={closeDialog}
                type="button"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>

            {dialog === "call" && <CallDialog agent={active} onClose={closeDialog} />}
            {dialog === "chat" && (
              <SecureMessageDialog
                agent={active}
                kind="chat"
                onClose={closeDialog}
                propertyId={propertyId}
                propertyTitle={propertyTitle}
              />
            )}
            {dialog === "inquiry" && (
              <SecureMessageDialog
                agent={active}
                kind="inquiry"
                onClose={closeDialog}
                propertyId={propertyId}
                propertyTitle={propertyTitle}
              />
            )}
            {dialog === "viewing" && (
              <AppointmentDialog
                agent={active}
                kind="in-person"
                onClose={closeDialog}
                propertyId={propertyId}
                propertyTitle={propertyTitle}
              />
            )}
            {dialog === "virtual" && (
              <AppointmentDialog
                agent={active}
                kind="virtual-tour"
                onClose={closeDialog}
                propertyId={propertyId}
                propertyTitle={propertyTitle}
              />
            )}
            {dialog === "offer" && (
              <OfferDialog
                agent={active}
                onClose={closeDialog}
                price={price}
                propertyId={propertyId}
                purpose={purpose}
              />
            )}
          </div>
        </div>
      )}
    </>
  )
}

function AuthPrompt({ purpose }: { purpose: string }) {
  return (
    <div className="mt-4 rounded-xl bg-surface p-4">
      <p className="text-[13px] leading-6 text-foreground/85">
        Sign in to {purpose}. Your messages, viewings and offers are tied to your EthioEstate account so you can
        follow every reply in one place.
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Link
          className="inline-flex h-11 items-center justify-center rounded-xl bg-primary text-[13px] font-bold text-cream"
          href="/login"
        >
          Sign in
        </Link>
        <Link
          className="inline-flex h-11 items-center justify-center rounded-xl border border-line bg-card text-[13px] font-bold text-foreground"
          href="/register"
        >
          Create account
        </Link>
      </div>
    </div>
  )
}

function SuccessPanel({
  children,
  onClose,
  href,
  linkLabel,
  title,
}: {
  children: ReactNode
  onClose: () => void
  href: string
  linkLabel: string
  title: string
}) {
  return (
    <div className="mt-4">
      <div className="flex items-start gap-3 rounded-xl bg-oksoft p-4 text-ok">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ok text-white">
          <Check aria-hidden="true" className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <p className="text-[13.5px] font-bold">{title}</p>
          <div className="mt-0.5 text-[12.5px] leading-5 text-ok/85">{children}</div>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Link
          className="inline-flex h-11 items-center justify-center rounded-xl bg-primary text-[13px] font-bold text-cream"
          href={href}
        >
          {linkLabel}
        </Link>
        <button
          className="inline-flex h-11 items-center justify-center rounded-xl border border-line text-[13px] font-bold text-foreground"
          onClick={onClose}
          type="button"
        >
          Done
        </button>
      </div>
    </div>
  )
}

function CallDialog({ agent, onClose }: { agent: AgentProfile; onClose: () => void }) {
  const firstName = agent.name.split(" ")[0]
  return (
    <div>
      <div className="mt-4 flex items-center gap-3 rounded-xl bg-brandsoft p-3.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt="" className="h-12 w-12 rounded-full object-cover" src={agent.avatar} />
        <div className="min-w-0">
          <p className="text-[13px] font-bold text-foreground">{agent.name}</p>
          <p className="text-[11.5px] text-muted">{agent.availabilityNote}</p>
        </div>
      </div>
      <div className="mt-3 rounded-xl border border-line bg-surface/60 p-4 text-center">
        <p className="text-[11px] font-bold uppercase tracking-wide text-muted">Masked call line</p>
        <p className="mt-1 font-display text-[24px] font-extrabold tracking-tight text-foreground">{agent.maskedPhone}</p>
        <p className="mx-auto mt-1 max-w-xs text-[12px] leading-5 text-muted">
          Dial this EthioEstate relay number to reach {firstName}. Your personal number is never shown to the agent.
        </p>
      </div>
      <a
        className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary text-[13.5px] font-bold text-cream transition hover:bg-deep"
        href={`tel:${agent.maskedPhone.replace(/\s/g, "")}`}
        onClick={onClose}
      >
        <Phone aria-hidden="true" className="h-4 w-4" /> Call now
      </a>
      <p className="mt-2 text-center text-[11px] text-muted">Standard operator call charges apply.</p>
    </div>
  )
}

function SecureMessageDialog({
  agent,
  kind,
  onClose,
  propertyId,
  propertyTitle,
}: {
  agent: AgentProfile
  kind: "chat" | "inquiry"
  onClose: () => void
  propertyId: string
  propertyTitle: string
}) {
  const { user, token } = useMarketplace()
  const [topic, setTopic] = useState("General question")
  const [message, setMessage] = useState(
    kind === "chat"
      ? `Hello ${agent.name.split(" ")[0]}, I am interested in ${propertyTitle}. Is it still available?`
      : ""
  )
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle")
  const [error, setError] = useState("")

  if (!user) {
    return <AuthPrompt purpose={kind === "chat" ? "send a secure message" : "submit an inquiry"} />
  }

  const submit = async () => {
    const trimmed = message.trim()
    if (trimmed.length < 5) {
      setError("Please write a few more details so the agent can help.")
      setStatus("error")
      return
    }
    setStatus("sending")
    setError("")
    try {
      const body = kind === "inquiry" ? `Topic: ${topic}\n${trimmed}` : trimmed
      await apiSend("/api/inquiries", "POST", { propertyId, propertyTitle, message: body }, token ?? undefined)
      setStatus("sent")
    } catch (requestError) {
      setStatus("error")
      setError(requestError instanceof Error ? requestError.message : "Unable to send your message.")
    }
  }

  if (status === "sent") {
    return (
      <SuccessPanel href="/messages" linkLabel="Open my inbox" onClose={onClose} title="Message sent securely">
        {kind === "chat" ? "Secure chat" : "Your inquiry"} was delivered to {agent.name}. Replies arrive in your
        EthioEstate inbox — no phone number is exchanged.
      </SuccessPanel>
    )
  }

  return (
    <div>
      {kind === "inquiry" && (
        <label className="mt-4 block">
          <span className="mb-1.5 block text-[12px] font-semibold text-foreground">What is your question about?</span>
          <select className={inputClass} onChange={(event) => setTopic(event.target.value)} value={topic}>
            <option>General question</option>
            <option>Availability</option>
            <option>Price &amp; payment terms</option>
            <option>Documents &amp; Carta</option>
            <option>Viewing or visit</option>
          </select>
        </label>
      )}
      <label className="mt-4 block">
        <span className="mb-1.5 block text-[12px] font-semibold text-foreground">Your message</span>
        <textarea
          autoFocus
          className="min-h-[120px] w-full resize-none rounded-xl border border-line bg-card p-3 text-[13px] leading-6 text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
          maxLength={2000}
          onChange={(event) => setMessage(event.target.value)}
          placeholder={`Ask ${agent.name.split(" ")[0]} anything about this property…`}
          value={message}
        />
      </label>
      <div className="mt-1 flex items-center justify-between text-[11px] text-muted">
        <span>Protected by EthioEstate masked messaging</span>
        <span className="tabular-nums">{message.length} / 2000</span>
      </div>
      {status === "error" && (
        <p aria-live="polite" className="mt-2 text-[12.5px] font-medium text-danger">
          {error}
        </p>
      )}
      <button
        className="mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary text-[13.5px] font-bold text-cream transition hover:bg-deep disabled:opacity-60"
        disabled={status === "sending" || message.trim().length === 0}
        onClick={() => void submit()}
        type="button"
      >
        <Send aria-hidden="true" className="h-4 w-4" />
        {status === "sending" ? "Sending…" : kind === "chat" ? "Send secure message" : "Submit inquiry"}
      </button>
    </div>
  )
}

function AppointmentDialog({
  agent,
  kind,
  onClose,
  propertyId,
  propertyTitle,
}: {
  agent: AgentProfile
  kind: "in-person" | "virtual-tour"
  onClose: () => void
  propertyId: string
  propertyTitle: string
}) {
  const { user, token } = useMarketplace()
  const today = new Date().toISOString().slice(0, 10)
  const [date, setDate] = useState("")
  const [slot, setSlot] = useState(TIME_SLOTS[1])
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle")
  const [error, setError] = useState("")

  if (!user) {
    return <AuthPrompt purpose={kind === "in-person" ? "book a viewing" : "request a live video tour"} />
  }

  const submit = async () => {
    if (!date) {
      setStatus("error")
      setError("Choose a preferred date for the visit.")
      return
    }
    if (date < today) {
      setStatus("error")
      setError("Please choose today or a future date.")
      return
    }
    setStatus("sending")
    setError("")
    try {
      await apiSend(
        "/api/appointments",
        "POST",
        { propertyId, propertyTitle, date, timeSlot: slot, type: kind },
        token ?? undefined
      )
      setStatus("sent")
    } catch (requestError) {
      setStatus("error")
      setError(requestError instanceof Error ? requestError.message : "Unable to request this visit.")
    }
  }

  if (status === "sent") {
    const prettyDate = new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    })
    return (
      <SuccessPanel
        href="/customer/viewings"
        linkLabel="View my viewings"
        onClose={onClose}
        title={kind === "in-person" ? "Viewing requested" : "Live video tour requested"}
      >
        {prettyDate}, {slot} with {agent.name}. The agent will confirm in your inbox
        {kind === "virtual-tour" ? " and share a Jitsi Meet link for the live tour." : "."}
      </SuccessPanel>
    )
  }

  return (
    <div>
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-[12px] font-semibold text-foreground">Preferred date</span>
          <input
            autoFocus
            className={inputClass}
            min={today}
            onChange={(event) => setDate(event.target.value)}
            type="date"
            value={date}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[12px] font-semibold text-foreground">Time slot</span>
          <select className={inputClass} onChange={(event) => setSlot(event.target.value)} value={slot}>
            {TIME_SLOTS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="mt-3 rounded-xl bg-surface/70 px-3.5 py-3 text-[12px] leading-5 text-muted">
        {kind === "in-person" ? (
          <>
            <span className="font-semibold text-foreground">In-person viewing.</span> {agent.name} meets you at the
            property; the exact address is shared once the visit is confirmed.
          </>
        ) : (
          <>
            <span className="font-semibold text-foreground">Live co-tour by video.</span> {agent.name} confirms the
            slot and sends a Jitsi Meet link to your inbox — no app install needed.
          </>
        )}
      </div>
      {status === "error" && (
        <p aria-live="polite" className="mt-2 text-[12.5px] font-medium text-danger">
          {error}
        </p>
      )}
      <button
        className="mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gold text-[13.5px] font-bold text-deep transition hover:bg-[#e2b053] disabled:opacity-60"
        disabled={status === "sending" || !date}
        onClick={() => void submit()}
        type="button"
      >
        <CalendarDays aria-hidden="true" className="h-4 w-4" />
        {status === "sending" ? "Sending request…" : kind === "in-person" ? "Request viewing" : "Request live video tour"}
      </button>
    </div>
  )
}

function OfferDialog({
  agent,
  onClose,
  price,
  propertyId,
  purpose,
}: {
  agent: AgentProfile
  onClose: () => void
  price: number
  propertyId: string
  purpose: "sale" | "rent"
}) {
  const { user, token } = useMarketplace()
  const [amount, setAmount] = useState("")
  const [financing, setFinancing] = useState<(typeof FINANCING_OPTIONS)[number]["value"]>("cash")
  const [message, setMessage] = useState("")
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle")
  const [error, setError] = useState("")

  if (!user) {
    return <AuthPrompt purpose="make an offer" />
  }

  const numericAmount = Number(amount || 0)
  const suggestions = [
    { label: "Asking price", value: price },
    { label: "-5%", value: Math.round(price * 0.95) },
    { label: "-10%", value: Math.round(price * 0.9) },
  ]

  const submit = async () => {
    if (!Number.isInteger(numericAmount) || numericAmount < 10_000) {
      setStatus("error")
      setError("Enter an offer of at least ETB 10,000.")
      return
    }
    setStatus("sending")
    setError("")
    try {
      await apiSend(
        "/api/offers",
        "POST",
        { propertyId, amountEtb: numericAmount, financing, message: message.trim() },
        token ?? undefined
      )
      setStatus("sent")
    } catch (requestError) {
      setStatus("error")
      setError(requestError instanceof Error ? requestError.message : "Unable to submit your offer.")
    }
  }

  if (status === "sent") {
    return (
      <SuccessPanel href="/customer/offers" linkLabel="Track my offers" onClose={onClose} title="Offer submitted">
        Your {purpose === "rent" ? "rental offer" : "offer"} of {etb(numericAmount)} was sent to {agent.name}. You will be
        notified when the owner responds.
      </SuccessPanel>
    )
  }

  return (
    <div>
      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-[12px] font-semibold text-foreground">Your offer (ETB)</span>
          <span className="text-[11.5px] text-muted">Asking {etb(price)}</span>
        </div>
        <input
          aria-label="Offer amount in ETB"
          autoFocus
          className={inputClass}
          inputMode="numeric"
          onChange={(event) => setAmount(event.target.value.replace(/[^\d]/g, "").slice(0, 12))}
          placeholder={String(Math.round(price * 0.95))}
          value={amount}
        />
        <div className="mt-2 flex flex-wrap gap-1.5">
          {suggestions.map((suggestion) => (
            <button
              className={cn(
                "inline-flex h-8 items-center rounded-lg border px-2.5 text-[11.5px] font-semibold transition",
                numericAmount === suggestion.value
                  ? "border-primary bg-brandsoft text-primary"
                  : "border-line text-foreground/75 hover:border-primary/40"
              )}
              key={suggestion.label}
              onClick={() => setAmount(String(suggestion.value))}
              type="button"
            >
              {suggestion.label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-[12px] text-muted">
          Offer amount:{" "}
          <span className="font-bold text-foreground">{numericAmount > 0 ? etb(numericAmount) : "—"}</span>
        </p>
      </div>

      <label className="mt-3 block">
        <span className="mb-1.5 block text-[12px] font-semibold text-foreground">How will you pay?</span>
        <select
          className={inputClass}
          onChange={(event) => setFinancing(event.target.value as typeof financing)}
          value={financing}
        >
          {FINANCING_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <label className="mt-3 block">
        <span className="mb-1.5 block text-[12px] font-semibold text-foreground">
          Note to the owner <span className="font-normal text-muted">(optional)</span>
        </span>
        <textarea
          className="min-h-[80px] w-full resize-none rounded-xl border border-line bg-card p-3 text-[13px] leading-6 text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
          maxLength={600}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Timeline, conditions or questions about the offer…"
          value={message}
        />
      </label>

      {status === "error" && (
        <p aria-live="polite" className="mt-2 text-[12.5px] font-medium text-danger">
          {error}
        </p>
      )}

      <button
        className="mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary text-[13.5px] font-bold text-cream transition hover:bg-deep disabled:opacity-60"
        disabled={status === "sending" || numericAmount < 10_000}
        onClick={() => void submit()}
        type="button"
      >
        <Handshake aria-hidden="true" className="h-4 w-4" />
        {status === "sending" ? "Submitting offer…" : "Submit offer"}
      </button>
      <p className="mt-2 text-center text-[11px] leading-4 text-muted">
        Submitting an offer does not create a binding contract. The owner can accept, decline or counter.
      </p>
    </div>
  )
}
