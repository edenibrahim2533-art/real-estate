"use client"

import { useState } from "react"
import Link from "next/link"
import { CheckCircle2 } from "lucide-react"

const fieldClass =
  "h-11 w-full rounded-xl border border-line bg-white px-3.5 text-[13.5px] text-foreground outline-none transition placeholder:text-muted/70 focus:border-primary focus:ring-2 focus:ring-primary/10"

export function ResetPasswordForm({ token }: { token: string }) {
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [done, setDone] = useState(false)

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError("")
    if (password.length < 8) {
      setError("Password must be at least 8 characters.")
      return
    }
    if (password !== confirm) {
      setError("Passwords do not match.")
      return
    }
    setBusy(true)
    try {
      const res = await fetch("/api/auth/password/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Unable to reset your password.")
        return
      }
      setDone(true)
    } catch {
      setError("Network error. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  if (!token) {
    return (
      <div className="rounded-3xl border border-line bg-white p-6 shadow-lift">
        <h1 className="font-display text-[24px] font-extrabold">Invalid reset link</h1>
        <p className="mt-2 text-[13px] text-muted">This link is missing its token. Request a new one to continue.</p>
        <Link className="mt-4 inline-block text-[13px] font-semibold text-primary hover:underline" href="/forgot-password">
          Request a new link
        </Link>
      </div>
    )
  }

  return (
    <div className="rounded-3xl border border-line bg-white p-5 shadow-lift sm:p-7">
      <h1 className="font-display text-[26px] font-extrabold leading-tight">Choose a new password</h1>
      <p className="mt-1.5 text-[13.5px] text-muted">Use at least 8 characters. All existing sessions will be signed out.</p>

      {done ? (
        <div className="mt-6 rounded-2xl border border-primary/25 bg-brandsoft/60 p-4">
          <p className="flex items-center gap-2 text-[13px] font-bold text-primary">
            <CheckCircle2 className="h-4 w-4" /> Password updated
          </p>
          <Link className="mt-3 inline-flex h-11 w-full items-center justify-center rounded-xl bg-primary text-[13.5px] font-bold text-cream" href="/login">
            Sign in with your new password
          </Link>
        </div>
      ) : (
        <form className="mt-6" noValidate onSubmit={onSubmit}>
          <label className="mb-1.5 block text-[12px] font-semibold" htmlFor="reset-password">
            New password
          </label>
          <input
            autoComplete="new-password"
            className={fieldClass}
            id="reset-password"
            onChange={(event) => setPassword(event.target.value)}
            placeholder="••••••••"
            type="password"
            value={password}
          />
          <label className="mb-1.5 mt-4 block text-[12px] font-semibold" htmlFor="reset-confirm">
            Confirm password
          </label>
          <input
            autoComplete="new-password"
            className={fieldClass}
            id="reset-confirm"
            onChange={(event) => setConfirm(event.target.value)}
            placeholder="••••••••"
            type="password"
            value={confirm}
          />
          {error && (
            <p className="mt-3 rounded-lg bg-dangersoft px-3 py-2 text-[12.5px] font-medium text-danger" role="alert">
              {error}
            </p>
          )}
          <button
            className="mt-5 inline-flex h-12 w-full items-center justify-center rounded-xl bg-primary text-[14px] font-bold text-cream transition hover:bg-deep disabled:cursor-wait disabled:opacity-60"
            disabled={busy}
            type="submit"
          >
            {busy ? "Saving…" : "Update password"}
          </button>
        </form>
      )}
    </div>
  )
}
