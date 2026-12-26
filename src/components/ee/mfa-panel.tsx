"use client"

import { useEffect, useState } from "react"
import { Check, Copy, KeyRound, ShieldCheck, ShieldOff } from "lucide-react"

interface EnrollState {
  secret: string
  otpauthUrl: string
}

export function MfaPanel() {
  const [enabled, setEnabled] = useState<boolean | null>(null)
  const [enroll, setEnroll] = useState<EnrollState | null>(null)
  const [code, setCode] = useState("")
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    fetch("/api/auth/mfa", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { enabled: false }))
      .then((data) => setEnabled(Boolean(data.enabled)))
      .catch(() => setEnabled(false))
  }, [])

  const startEnroll = async () => {
    setBusy(true)
    setError("")
    try {
      const res = await fetch("/api/auth/mfa", { method: "POST" })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Unable to start setup.")
      setEnroll({ secret: data.secret, otpauthUrl: data.otpauthUrl })
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to start setup.")
    } finally {
      setBusy(false)
    }
  }

  const confirmEnroll = async () => {
    setBusy(true)
    setError("")
    try {
      const res = await fetch("/api/auth/mfa", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Invalid code.")
      setEnabled(true)
      setEnroll(null)
      setCode("")
      setRecoveryCodes(data.recoveryCodes ?? [])
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid code.")
    } finally {
      setBusy(false)
    }
  }

  const disable = async () => {
    setBusy(true)
    setError("")
    try {
      const res = await fetch("/api/auth/mfa", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Invalid code.")
      setEnabled(false)
      setCode("")
      setRecoveryCodes([])
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid code.")
    } finally {
      setBusy(false)
    }
  }

  const copySecret = async () => {
    if (!enroll) return
    await navigator.clipboard?.writeText(enroll.secret).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <section aria-labelledby="mfa-heading" className="rounded-3xl border border-line/80 bg-card p-4 shadow-soft">
      <div className="flex items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 font-display text-[13.5px] font-bold" id="mfa-heading">
          <ShieldCheck className="h-4 w-4 text-primary" /> Two-factor authentication
        </h3>
        <span
          className={
            enabled
              ? "rounded-full bg-oksoft px-2.5 py-1 text-[11px] font-bold text-ok"
              : "rounded-full bg-surface px-2.5 py-1 text-[11px] font-bold text-muted"
          }
        >
          {enabled === null ? "Checking…" : enabled ? "Enabled" : "Not enabled"}
        </span>
      </div>

      {enabled === false && !enroll && (
        <div className="mt-3">
          <p className="text-[12px] leading-5 text-muted">
            Protect your account with a 6-digit code from an authenticator app (Google Authenticator, Authy, 1Password).
          </p>
          <button
            className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-[12.5px] font-bold text-cream hover:bg-deep disabled:opacity-60"
            disabled={busy}
            onClick={startEnroll}
            type="button"
          >
            <KeyRound className="h-4 w-4" /> Set up authenticator
          </button>
        </div>
      )}

      {enroll && (
        <div className="mt-3 rounded-xl border border-primary/25 bg-brandsoft/40 p-3">
          <p className="text-[12px] leading-5 text-foreground/80">
            Add this key to your authenticator app, then enter the code it shows.
          </p>
          <div className="mt-2 flex items-center gap-2 rounded-lg border border-line bg-card px-3 py-2 font-mono text-[12px] tracking-wider text-foreground">
            <span className="min-w-0 flex-1 break-all">{enroll.secret}</span>
            <button aria-label="Copy setup key" className="text-muted hover:text-foreground" onClick={copySecret} type="button">
              {copied ? <Check className="h-4 w-4 text-ok" /> : <Copy className="h-4 w-4" />}
            </button>
          </div>
          <a className="mt-2 inline-block text-[11.5px] font-semibold text-primary underline" href={enroll.otpauthUrl}>
            Open in authenticator app
          </a>
          <label className="mb-1 mt-3 block text-[12px] font-semibold" htmlFor="mfa-code">
            6-digit code
          </label>
          <div className="flex gap-2">
            <input
              autoComplete="one-time-code"
              className="h-11 w-full rounded-xl border border-line bg-card px-3.5 text-[13px] text-foreground shadow-soft outline-none transition placeholder:text-muted/70 focus:border-primary/70 focus:ring-4 focus:ring-primary/10"
              id="mfa-code"
              inputMode="numeric"
              maxLength={6}
              onChange={(event) => setCode(event.target.value)}
              placeholder="123456"
              value={code}
            />
            <button
              className="shrink-0 rounded-xl bg-primary px-3.5 py-2 text-[12.5px] font-bold text-cream hover:bg-deep disabled:opacity-60"
              disabled={busy || code.length < 6}
              onClick={confirmEnroll}
              type="button"
            >
              Verify
            </button>
          </div>
        </div>
      )}

      {recoveryCodes.length > 0 && (
        <div className="mt-3 rounded-xl border border-gold/40 bg-goldsoft/60 p-3">
          <p className="text-[12px] font-bold text-golddeep">Save your recovery codes</p>
          <p className="mt-1 text-[11.5px] leading-5 text-muted">Each code works once if you lose access to your authenticator.</p>
          <ul className="mt-2 grid grid-cols-2 gap-1.5 font-mono text-[12px] text-foreground">
            {recoveryCodes.map((value) => (
              <li className="rounded-lg bg-card px-2 py-1 text-center" key={value}>
                {value}
              </li>
            ))}
          </ul>
        </div>
      )}

      {enabled && (
        <div className="mt-3">
          <label className="mb-1 block text-[12px] font-semibold" htmlFor="mfa-disable-code">
            Disable with a current code
          </label>
          <div className="flex gap-2">
            <input
              className="h-11 w-full rounded-xl border border-line bg-card px-3.5 text-[13px] text-foreground shadow-soft outline-none transition placeholder:text-muted/70 focus:border-primary/70 focus:ring-4 focus:ring-primary/10"
              id="mfa-disable-code"
              inputMode="numeric"
              onChange={(event) => setCode(event.target.value)}
              placeholder="6-digit or recovery code"
              value={code}
            />
            <button
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-line px-3 py-2 text-[12.5px] font-bold text-danger hover:bg-dangersoft disabled:opacity-60"
              disabled={busy || !code.trim()}
              onClick={disable}
              type="button"
            >
              <ShieldOff className="h-4 w-4" /> Disable
            </button>
          </div>
        </div>
      )}

      {error && (
        <p className="mt-2 rounded-2xl border border-danger/20 bg-dangersoft/80 px-3.5 py-2.5 text-[12px] font-medium text-danger" role="alert">
          {error}
        </p>
      )}
    </section>
  )
}
