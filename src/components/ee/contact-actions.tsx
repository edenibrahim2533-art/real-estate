"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { CalendarDays, Check, Copy, MessageCircle, Phone, Send, Share2, X } from "lucide-react"
import { FavoriteButton } from "@/components/ee/listing-card"
import { useMarketplace } from "@/context/marketplace-context"

export function ContactActions({
  propertyId,
  propertyTitle,
  agentPhone,
}: {
  propertyId: string
  propertyTitle: string
  agentPhone?: string
}) {
  const { user, token } = useMarketplace()
  const [mode, setMode] = useState<"inquiry" | "viewing" | null>(null)
  const [message, setMessage] = useState("")
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle")
  const [error, setError] = useState("")
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!mode) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMode(null)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [mode])

  const open = (next: "inquiry" | "viewing") => {
    setStatus("idle")
    setError("")
    setMessage(
      next === "viewing"
        ? `Hello, I would like to schedule a viewing for ${propertyTitle}.`
        : `Hello, I am interested in ${propertyTitle}. Could you share more details?`
    )
    setMode(next)
  }

  const submit = async () => {
    if (!user || !message.trim()) return
    setStatus("sending")
    setError("")
    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ propertyId, propertyTitle, message: message.trim() }),
      })
      if (!response.ok) {
        const body = await response.json().catch(() => ({ error: "Unable to send inquiry." }))
        throw new Error(body.error ?? "Unable to send inquiry.")
      }
      setStatus("sent")
    } catch (requestError) {
      setStatus("error")
      setError(requestError instanceof Error ? requestError.message : "Unable to send inquiry.")
    }
  }

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-2.5">
        <button
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary text-[13.5px] font-bold text-cream transition hover:bg-deep"
          onClick={() => open("inquiry")}
          type="button"
        >
          <MessageCircle className="h-4 w-4" /> Inquire Now
        </button>
        <button
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gold text-[13.5px] font-bold text-deep transition hover:bg-[#e2b053]"
          onClick={() => open("viewing")}
          type="button"
        >
          <CalendarDays className="h-4 w-4" /> Request Viewing
        </button>
      </div>
      <div className="mt-2.5 grid grid-cols-4 gap-2.5">
        <a
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-line bg-white text-[12px] font-semibold text-foreground hover:border-primary/40"
          href={agentPhone ? `tel:${agentPhone.replace(/\s/g, "")}` : "/messages"}
        >
          <Phone className="h-3.5 w-3.5" /> Call
        </a>
        <Link
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-line bg-white text-[12px] font-semibold text-foreground hover:border-primary/40"
          href="/messages"
        >
          <MessageCircle className="h-3.5 w-3.5" /> Chat
        </Link>
        <span className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-line bg-white text-[12px] font-semibold text-foreground">
          <FavoriteButton className="h-auto w-auto bg-transparent text-muted shadow-none hover:scale-100" slug={propertyId} />
          Save
        </span>
        <button
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-line bg-white text-[12px] font-semibold text-foreground hover:border-primary/40"
          onClick={() => void share()}
          type="button"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-ok" /> : <Share2 className="h-3.5 w-3.5" />}
          {copied ? "Copied" : "Share"}
        </button>
      </div>

      {mode && (
        <div
          className="fixed inset-0 z-[80] grid place-items-center bg-forest/60 p-4 backdrop-blur-sm"
          onClick={() => setMode(null)}
        >
          <div
            aria-labelledby="inquiry-title"
            aria-modal="true"
            className="w-full max-w-md rounded-2xl border border-line bg-white p-5 shadow-lift"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-[18px] font-extrabold" id="inquiry-title">
                  {mode === "viewing" ? "Request a viewing" : "Send an inquiry"}
                </h2>
                <p className="mt-1 text-[12.5px] text-muted">{propertyTitle}</p>
              </div>
              <button
                aria-label="Close dialog"
                className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-surface"
                onClick={() => setMode(null)}
                type="button"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {!user ? (
              <div className="mt-4 rounded-xl bg-surface p-4 text-[13px] leading-6 text-foreground/80">
                Sign in to send an {mode === "viewing" ? "viewing request" : "inquiry"}. Your message is shared with the
                listing agent through EthioEstate masked chat.
                <div className="mt-3 flex gap-2">
                  <Link
                    className="inline-flex h-10 flex-1 items-center justify-center rounded-xl bg-primary text-[13px] font-bold text-cream"
                    href="/login"
                  >
                    Sign in
                  </Link>
                  <Link
                    className="inline-flex h-10 flex-1 items-center justify-center rounded-xl border border-line text-[13px] font-bold"
                    href="/register"
                  >
                    Create account
                  </Link>
                </div>
              </div>
            ) : status === "sent" ? (
              <div className="mt-4 flex items-start gap-3 rounded-xl bg-oksoft p-4 text-[13px] text-ok">
                <Check className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-bold">Message sent</p>
                  <p className="mt-0.5 text-ok/80">The agent will reply in your inbox. You can track it under My Leads.</p>
                </div>
              </div>
            ) : (
              <>
                <label className="mt-4 block">
                  <span className="mb-1.5 block text-[12px] font-semibold">Your message</span>
                  <textarea
                    autoFocus
                    className="min-h-[110px] w-full resize-none rounded-xl border border-line p-3 text-[13px] outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
                    onChange={(event) => setMessage(event.target.value)}
                    value={message}
                  />
                </label>
                {status === "error" && (
                  <p aria-live="polite" className="mt-2 text-[12.5px] font-medium text-danger">
                    {error}
                  </p>
                )}
                <button
                  className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-[13.5px] font-bold text-cream disabled:opacity-60"
                  disabled={status === "sending" || !message.trim()}
                  onClick={() => void submit()}
                  type="button"
                >
                  <Send className="h-4 w-4" />
                  {status === "sending" ? "Sending…" : mode === "viewing" ? "Send viewing request" : "Send inquiry"}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  )
}

export function CopyLinkButton() {
  const [copied, setCopied] = useState(false)
  return (
    <button
      className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-primary"
      onClick={() => {
        void navigator.clipboard?.writeText(window.location.href)
        setCopied(true)
        setTimeout(() => setCopied(false), 1500)
      }}
      type="button"
    >
      <Copy className="h-3.5 w-3.5" /> {copied ? "Link copied" : "Copy link"}
    </button>
  )
}
