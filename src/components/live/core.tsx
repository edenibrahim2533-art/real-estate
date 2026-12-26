"use client"

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { Loader2, RefreshCw } from "lucide-react"
import { cn } from "@/lib/utils"
import { formatEthiopianDate } from "@/lib/format"

export function useApi<T>(url: string | null, options: { refreshMs?: number } = {}) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(Boolean(url))
  const [tick, setTick] = useState(0)
  const mounted = useRef(true)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  const reload = useCallback(() => setTick((value) => value + 1), [])

  useEffect(() => {
    if (!url) return
    let cancelled = false
    setLoading(true)
    fetch(url, { cache: "no-store" })
      .then(async (res) => {
        const body = await res.json().catch(() => ({}))
        if (!res.ok) throw new Error(body.error || `Request failed (${res.status})`)
        return body as T
      })
      .then((body) => {
        if (!cancelled) {
          setData(body)
          setError("")
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Request failed")
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [url, tick])

  useEffect(() => {
    if (!options.refreshMs || !url) return
    const timer = setInterval(() => setTick((value) => value + 1), options.refreshMs)
    return () => clearInterval(timer)
  }, [options.refreshMs, url])

  return { data, error, loading, reload }
}

export async function apiAction<T = unknown>(url: string, method: string, body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error((data as { error?: string }).error || `Request failed (${res.status})`)
  return data as T
}

export const etb = (value: number) => `ETB ${Math.round(value).toLocaleString("en-US")}`

export const dateLabel = (iso?: string | null) => {
  if (!iso) return "—"
  const parsed = new Date(iso.length <= 10 ? `${iso}T00:00:00Z` : iso)
  if (Number.isNaN(parsed.getTime())) return iso
  const gregorian = parsed.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
  const ethiopian = formatEthiopianDate(parsed.toISOString())
  return ethiopian ? `${gregorian} · ${ethiopian}` : gregorian
}

export function PanelFrame({
  title,
  action,
  children,
  className,
}: {
  title: string
  action?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section className={cn("rounded-2xl border border-line bg-card p-4 shadow-card sm:p-5", className)}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-[15px] font-bold text-foreground">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}

export function Btn({
  children,
  onClick,
  type = "button",
  tone = "primary",
  disabled,
  className,
  ariaExpanded,
  ariaControls,
  ariaLabel,
}: {
  children: ReactNode
  onClick?: () => void
  type?: "button" | "submit"
  tone?: "primary" | "outline" | "danger"
  disabled?: boolean
  className?: string
  ariaExpanded?: boolean
  ariaControls?: string
  ariaLabel?: string
}) {
  return (
    <button
      aria-controls={ariaControls}
      aria-expanded={ariaExpanded}
      aria-label={ariaLabel}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-[12.5px] font-bold transition disabled:cursor-not-allowed disabled:opacity-60",
        tone === "primary" && "bg-primary text-cream hover:bg-deep",
        tone === "outline" && "border border-line bg-card text-foreground hover:border-primary/40",
        tone === "danger" && "border border-line text-danger hover:bg-dangersoft",
        className,
      )}
      disabled={disabled}
      onClick={onClick}
      type={type}
    >
      {children}
    </button>
  )
}

export function StateRow({ loading, error, empty, onRetry }: { loading?: boolean; error?: string; empty?: boolean; onRetry?: () => void }) {
  if (loading) {
    return (
      <p className="flex items-center gap-2 py-4 text-[12.5px] text-muted">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading…
      </p>
    )
  }
  if (error) {
    return (
      <p className="flex flex-wrap items-center gap-2 rounded-lg bg-dangersoft px-3 py-2 text-[12.5px] font-medium text-danger" role="alert">
        {error}
        {onRetry && (
          <button className="inline-flex items-center gap-1 font-bold underline" onClick={onRetry} type="button">
            <RefreshCw className="h-3.5 w-3.5" /> Retry
          </button>
        )}
      </p>
    )
  }
  if (empty) return <p className="py-3 text-[12.5px] text-muted">Nothing here yet.</p>
  return null
}

export const inputCls =
  "h-10 w-full rounded-xl border border-line bg-card px-3 text-[13px] text-foreground outline-none transition placeholder:text-muted/70 focus:border-primary focus:ring-2 focus:ring-primary/10"

export function StatCard({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="rounded-2xl border border-line bg-card p-4">
      <p className="text-[11px] font-bold uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 font-display text-[22px] font-extrabold text-foreground">{value}</p>
      {hint && <p className="mt-0.5 text-[11.5px] text-muted">{hint}</p>}
    </div>
  )
}

export function Badge({ children, tone = "grey", className }: { children: ReactNode; tone?: "green" | "gold" | "red" | "grey" | "blue"; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2 py-0.5 text-[10.5px] font-bold capitalize",
        tone === "green" && "bg-oksoft text-ok",
        tone === "gold" && "bg-goldsoft text-golddeep",
        tone === "red" && "bg-dangersoft text-danger",
        tone === "blue" && "bg-brandsoft text-primary",
        tone === "grey" && "bg-surface text-muted",
        className,
      )}
    >
      {children}
    </span>
  )
}

export function Th({ children, className }: { children?: ReactNode; className?: string }) {
  return <th className={cn("px-3 py-2 text-left text-[11px] font-bold uppercase tracking-wide text-muted", className)}>{children}</th>
}

export function Td({ children, className }: { children: ReactNode; className?: string }) {
  return <td className={cn("px-3 py-2.5 align-middle text-[12.5px] text-foreground", className)}>{children}</td>
}
