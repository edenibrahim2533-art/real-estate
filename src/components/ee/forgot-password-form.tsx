"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowLeft, MailCheck } from "lucide-react"
import { useTranslation } from "@/i18n-context"

const fieldClass =
  "h-11 w-full rounded-xl border border-line bg-card px-3.5 text-[13.5px] text-foreground outline-none transition placeholder:text-muted/70 focus:border-primary focus:ring-2 focus:ring-primary/10"

export function ForgotPasswordForm() {
  const { t } = useTranslation()
  const [email, setEmail] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [sent, setSent] = useState<{ message: string; devResetUrl?: string } | null>(null)

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError("")
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(t("forgotErrInvalidEmail"))
      return
    }
    setBusy(true)
    try {
      const res = await fetch("/api/auth/password/forgot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || t("forgotErrSend"))
        return
      }
      setSent({ message: data.message, devResetUrl: data.devResetUrl })
    } catch {
      setError(t("networkErrorRetry"))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="rounded-3xl border border-line bg-card p-5 shadow-lift sm:p-7">
      <h1 className="font-display text-[26px] font-extrabold leading-tight">{t("forgotTitle")}</h1>
      <p className="mt-1.5 text-[13.5px] text-muted">{t("forgotSubtitle")}</p>

      {sent ? (
        <div className="mt-6 rounded-2xl border border-primary/25 bg-brandsoft/60 p-4">
          <p className="flex items-center gap-2 text-[13px] font-bold text-primary">
            <MailCheck className="h-4 w-4" /> {t("forgotCheckInbox")}
          </p>
          <p className="mt-1.5 text-[12.5px] leading-6 text-foreground/80">{sent.message}</p>
          {sent.devResetUrl && (
            <p className="mt-3 rounded-lg bg-card px-3 py-2 text-[12px] leading-5 text-muted">
              {t("forgotDevPreview")}{" "}
              <Link className="font-semibold text-primary underline" href={sent.devResetUrl}>
                {t("forgotOpenReset")}
              </Link>
            </p>
          )}
        </div>
      ) : (
        <form className="mt-6" noValidate onSubmit={onSubmit}>
          <label className="mb-1.5 block text-[12px] font-semibold" htmlFor="forgot-email">
            {t("forgotEmailLabel")}
          </label>
          <input
            autoComplete="email"
            className={fieldClass}
            id="forgot-email"
            inputMode="email"
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            value={email}
          />
          {error && (
            <p className="mt-2 rounded-lg bg-dangersoft px-3 py-2 text-[12.5px] font-medium text-danger" role="alert">
              {error}
            </p>
          )}
          <button
            className="mt-5 inline-flex h-12 w-full items-center justify-center rounded-xl bg-primary text-[14px] font-bold text-cream transition hover:bg-deep disabled:cursor-wait disabled:opacity-60"
            disabled={busy}
            type="submit"
          >
            {busy ? t("forgotSending") : t("forgotSendLink")}
          </button>
        </form>
      )}

      <Link className="mt-5 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-primary hover:underline" href="/login">
        <ArrowLeft className="h-3.5 w-3.5" /> {t("forgotBackToSignIn")}
      </Link>
    </div>
  )
}
