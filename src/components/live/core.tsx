"use client"

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { AlertCircle, Inbox, Loader2, RefreshCw } from "lucide-react"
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

export type LiveTone = "green" | "gold" | "red" | "grey" | "blue"

const chipTones: Record<LiveTone, string> = {
  green: "bg-brandsoft text-primary ring-primary/10",
  gold: "bg-goldsoft text-goldink ring-gold/25",
  red: "bg-dangersoft text-danger ring-danger/10",
  grey: "bg-surface text-muted ring-line",
  blue: "bg-infosoft text-info ring-info/10",
}

/* ---------------------------------------------------------------- */
/*  Portal workspace hero — the signature band on portal landings    */
/* ---------------------------------------------------------------- */

export function OverviewHero({
  eyebrow,
  title,
  description,
  actions,
  aside,
}: {
  eyebrow?: string
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  aside?: ReactNode
}) {
  return (
    <section className="relative isolate overflow-hidden rounded-[28px] ee-bg-brand px-5 py-6 text-cream shadow-lift sm:px-7 sm:py-7">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-70 [background-image:linear-gradient(to_right,rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:46px_46px] [mask-image:radial-gradient(ellipse_80%_70%_at_15%_0%,#000_15%,transparent_75%)]"
      />
      <div className="relative flex flex-wrap items-end justify-between gap-x-6 gap-y-5">
        <div className="min-w-0 max-w-2xl">
          {eyebrow && (
            <p className="inline-flex items-center gap-2.5 text-[10.5px] font-bold uppercase tracking-[0.22em] text-gold-bright">
              <span aria-hidden="true" className="h-px w-6 ee-bg-gold" />
              {eyebrow}
            </p>
          )}
          <h2 className="mt-2.5 font-display text-[25px] font-extrabold leading-[1.06] tracking-tight sm:text-[32px]">{title}</h2>
          {description && <p className="mt-2.5 max-w-xl text-[13px] leading-6 text-cream/75">{description}</p>}
          {actions && <div className="mt-5 flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
        {aside && <div className="w-full max-w-xs shrink-0 sm:w-auto">{aside}</div>}
      </div>
    </section>
  )
}

export function LiveBadge({ children = "Live data" }: { children?: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-cream/15 bg-cream/[0.08] px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.12em] text-cream/80 backdrop-blur">
      <span aria-hidden="true" className="ee-live-dot h-1.5 w-1.5 rounded-full bg-gold-bright" />
      {children}
    </span>
  )
}

/* ---------------------------------------------------------------- */
/*  Core building blocks used by every live portal panel             */
/* ---------------------------------------------------------------- */

export function PanelFrame({
  title,
  action,
  children,
  className,
  icon,
  description,
  bodyClassName,
}: {
  title: string
  action?: ReactNode
  children: ReactNode
  className?: string
  icon?: ReactNode
  description?: ReactNode
  bodyClassName?: string
}) {
  return (
    <section className={cn("relative rounded-3xl border border-line/80 bg-card shadow-card", className)}>
      <div className="mb-1 flex flex-wrap items-center justify-between gap-2.5 px-5 pt-4 sm:pt-5">
        <div className="flex min-w-0 items-center gap-3">
          {icon && (
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[14px] bg-brandsoft text-primary ring-1 ring-inset ring-primary/10">
              {icon}
            </span>
          )}
          <div className="min-w-0">
            <h2 className="truncate font-display text-[15px] font-bold tracking-tight text-foreground">{title}</h2>
            {description && <p className="mt-0.5 text-[11.5px] leading-4 text-muted">{description}</p>}
          </div>
        </div>
        {action && <div className="flex flex-wrap items-center gap-1.5">{action}</div>}
      </div>
      <div className={cn("p-5 pt-3.5", bodyClassName)}>{children}</div>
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
        "inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[12.5px] font-bold tracking-[-0.01em] transition-all duration-300 disabled:pointer-events-none disabled:opacity-50",
        tone === "primary" &&
          "ee-bg-brand text-cream shadow-pill hover:-translate-y-px hover:shadow-[0_14px_30px_-14px_rgba(13,93,67,0.75)] active:translate-y-0",
        tone === "outline" &&
          "border border-line/80 bg-card/80 text-foreground hover:-translate-y-px hover:border-primary/40 hover:text-primary hover:shadow-soft active:translate-y-0",
        tone === "danger" &&
          "border border-danger/25 bg-dangersoft/60 text-danger hover:-translate-y-px hover:bg-dangersoft active:translate-y-0",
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
      <div className="space-y-2.5 py-2" role="status" aria-live="polite">
        <span className="sr-only">Loading…</span>
        {[0, 1, 2].map((index) => (
          <div className="h-4 animate-pulse rounded-full bg-surface" key={index} style={{ width: `${88 - index * 16}%` }} />
        ))}
      </div>
    )
  }
  if (error) {
    return (
      <p
        className="my-2 flex flex-wrap items-center gap-2.5 rounded-2xl border border-danger/20 bg-dangersoft/80 px-3.5 py-2.5 text-[12.5px] font-medium text-danger"
        role="alert"
      >
        <AlertCircle aria-hidden="true" className="h-4 w-4 shrink-0" />
        <span className="min-w-0 flex-1">{error}</span>
        {onRetry && (
          <button
            className="inline-flex items-center gap-1 rounded-full border border-danger/25 bg-card/60 px-2.5 py-1 text-[11.5px] font-bold text-danger transition hover:bg-card"
            onClick={onRetry}
            type="button"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Retry
          </button>
        )}
      </p>
    )
  }
  if (empty) {
    return (
      <p className="my-2 flex items-center gap-2 rounded-2xl border border-dashed border-line bg-surface/40 px-3.5 py-3 text-[12.5px] text-muted">
        <Inbox aria-hidden="true" className="h-4 w-4 shrink-0" /> Nothing here yet.
      </p>
    )
  }
  return null
}

export const inputCls =
  "h-11 w-full rounded-xl border border-line bg-card px-3.5 text-[13px] text-foreground shadow-soft outline-none transition placeholder:text-muted/70 focus:border-primary/70 focus:ring-4 focus:ring-primary/10"

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "green",
  className,
}: {
  label: string
  value: ReactNode
  hint?: ReactNode
  icon?: ReactNode
  tone?: LiveTone
  className?: string
}) {
  return (
    <div
      className={cn(
        "ee-lift group relative flex flex-col justify-between rounded-3xl border border-line/80 bg-card p-4 shadow-soft sm:p-5",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-[10.5px] font-bold uppercase leading-4 tracking-[0.14em] text-muted">{label}</p>
        {icon && (
          <span
            className={cn(
              "grid h-9 w-9 shrink-0 place-items-center rounded-2xl ring-1 ring-inset transition-transform duration-500 group-hover:scale-105",
              chipTones[tone],
            )}
          >
            {icon}
          </span>
        )}
      </div>
      <div className="mt-2">
        <p className="tnum font-display text-[25px] font-extrabold leading-none tracking-tight text-foreground sm:text-[28px]">{value}</p>
        {hint && <p className="mt-2 text-[11.5px] font-medium leading-4 text-muted">{hint}</p>}
      </div>
    </div>
  )
}

export function Badge({ children, tone = "grey", className }: { children: ReactNode; tone?: LiveTone; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[10.5px] font-bold capitalize leading-none ring-1 ring-inset",
        tone === "green" && "bg-oksoft text-ok ring-ok/15",
        tone === "gold" && "bg-goldsoft text-goldink ring-gold/30",
        tone === "red" && "bg-dangersoft text-danger ring-danger/15",
        tone === "blue" && "bg-brandsoft text-primary ring-primary/15",
        tone === "grey" && "bg-surface text-muted ring-line",
        className,
      )}
    >
      {children}
    </span>
  )
}

export function TableWrap({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("ee-scroll overflow-x-auto rounded-2xl border border-line/80 bg-card", className)}>{children}</div>
  )
}

export function Th({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <th
      className={cn(
        "whitespace-nowrap px-3.5 py-2.5 text-left text-[10.5px] font-bold uppercase tracking-[0.12em] text-muted",
        className,
      )}
    >
      {children}
    </th>
  )
}

export function Td({ children, className }: { children: ReactNode; className?: string }) {
  return <td className={cn("px-3.5 py-3 align-middle text-[12.5px] text-foreground", className)}>{children}</td>
}
