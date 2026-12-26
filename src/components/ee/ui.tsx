import { ReactNode } from "react"
import { cn } from "@/lib/utils"

export type Tone = "green" | "gold" | "red" | "grey" | "blue" | "dark"

const toneStyles: Record<Tone, string> = {
  green: "bg-oksoft text-ok ring-ok/15",
  gold: "bg-goldsoft text-goldink ring-gold/30",
  red: "bg-dangersoft text-danger ring-danger/15",
  grey: "bg-surface text-muted ring-line",
  blue: "bg-infosoft text-info ring-info/15",
  dark: "bg-deep text-cream ring-cream/10",
}

export function Pill({
  children,
  tone = "green",
  className,
  icon,
}: {
  children: ReactNode
  tone?: Tone
  className?: string
  icon?: ReactNode
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none ring-1 ring-inset",
        toneStyles[tone],
        className
      )}
    >
      {icon}
      {children}
    </span>
  )
}

export function Card({
  children,
  className,
  id,
}: {
  children: ReactNode
  className?: string
  id?: string
}) {
  return (
    <section className={cn("rounded-3xl border border-line/80 bg-card shadow-card", className)} id={id}>
      {children}
    </section>
  )
}

export function Panel({
  title,
  icon,
  action,
  children,
  className,
  bodyClassName,
  id,
}: {
  title?: ReactNode
  icon?: ReactNode
  action?: ReactNode
  children: ReactNode
  className?: string
  bodyClassName?: string
  id?: string
}) {
  return (
    <Card className={className} id={id}>
      {(title || action) && (
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line/70 px-5 py-4">
          <h2 className="flex items-center gap-2.5 font-display text-[15px] font-bold tracking-tight text-foreground">
            {icon && <span className="grid h-8 w-8 place-items-center rounded-xl bg-brandsoft text-primary">{icon}</span>}
            {title}
          </h2>
          {action}
        </header>
      )}
      <div className={cn("p-5", bodyClassName)}>{children}</div>
    </Card>
  )
}

export function SectionTitle({
  eyebrow,
  title,
  subtitle,
  action,
  className,
}: {
  eyebrow?: string
  title: ReactNode
  subtitle?: ReactNode
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-4", className)}>
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="inline-flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.2em] text-goldink">
            <span aria-hidden="true" className="h-px w-7 bg-gradient-to-r from-transparent to-gold" />
            {eyebrow}
          </p>
        )}
        <h2 className="mt-2 font-display text-[26px] font-extrabold leading-[1.1] text-foreground sm:text-[32px]">
          {title}
        </h2>
        {subtitle && <p className="mt-2.5 text-sm leading-6 text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

export function Avatar({
  src,
  alt,
  size = 40,
  className,
  ring = true,
}: {
  src: string
  alt: string
  size?: number
  className?: string
  ring?: boolean
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      alt={alt}
      className={cn("shrink-0 rounded-full object-cover", ring && "ring-2 ring-card shadow-soft", className)}
      height={size}
      src={src}
      style={{ width: size, height: size }}
      width={size}
    />
  )
}

export function IconBox({
  children,
  tone = "green",
  className,
}: {
  children: ReactNode
  tone?: "green" | "gold" | "red" | "grey" | "blue" | "dark"
  className?: string
}) {
  const styles: Record<string, string> = {
    green: "bg-brandsoft text-primary ring-primary/10",
    gold: "bg-goldsoft text-goldink ring-gold/25",
    red: "bg-dangersoft text-danger ring-danger/10",
    grey: "bg-surface text-muted ring-line",
    blue: "bg-infosoft text-info ring-info/10",
    dark: "bg-deep text-cream ring-cream/10",
  }
  return (
    <span
      className={cn(
        "grid h-11 w-11 shrink-0 place-items-center rounded-2xl ring-1 ring-inset",
        styles[tone],
        className
      )}
    >
      {children}
    </span>
  )
}

export function Metric({
  icon,
  label,
  value,
  hint,
  tone = "green",
  className,
}: {
  icon?: ReactNode
  label: string
  value: ReactNode
  hint?: ReactNode
  tone?: "green" | "gold" | "red" | "grey" | "blue" | "dark"
  className?: string
}) {
  return (
    <div
      className={cn(
        "ee-lift flex items-center gap-3.5 rounded-3xl border border-line/80 bg-card px-5 py-4 shadow-soft",
        className
      )}
    >
      {icon && <IconBox tone={tone}>{icon}</IconBox>}
      <div className="min-w-0">
        <p className="truncate text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">{label}</p>
        <p className="tnum font-display text-[23px] font-extrabold leading-tight tracking-tight text-foreground">{value}</p>
        {hint && <p className="text-[11px] font-semibold text-ok">{hint}</p>}
      </div>
    </div>
  )
}

export function Progress({
  value,
  tone = "#1f7a4d",
  track = "rgb(var(--line))",
  className,
}: {
  value: number
  tone?: string
  track?: string
  className?: string
}) {
  return (
    <div
      className={cn("h-2 w-full overflow-hidden rounded-full", className)}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value)}
      style={{ background: track }}
    >
      <div className="h-full rounded-full transition-[width]" style={{ width: `${Math.min(100, Math.max(0, value))}%`, background: tone }} />
    </div>
  )
}

export function Donut({
  value,
  size = 88,
  stroke = 9,
  color = "#1f7a4d",
  track = "rgb(var(--line))",
  children,
  ariaLabel,
}: {
  value: number
  size?: number
  stroke?: number
  color?: string
  track?: string
  children?: ReactNode
  ariaLabel?: string
}) {
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const dash = (Math.min(100, Math.max(0, value)) / 100) * circumference
  return (
    <div
      className="relative grid shrink-0 place-items-center"
      role="img"
      aria-label={ariaLabel ?? `${Math.round(value)} percent`}
      style={{ width: size, height: size }}
    >
      <svg className="-rotate-90" height={size} width={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} fill="none" r={radius} style={{ stroke: track }} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          fill="none"
          r={radius}
          stroke={color}
          strokeDasharray={`${dash} ${circumference - dash}`}
          strokeLinecap="round"
          strokeWidth={stroke}
        />
      </svg>
      <div className="absolute text-center leading-none">{children}</div>
    </div>
  )
}

export function Rows({ children, className }: { children: ReactNode; className?: string }) {
  return <ul className={cn("divide-y divide-line/70", className)}>{children}</ul>
}

export function Field({
  label,
  required,
  children,
  className,
  hint,
}: {
  label: string
  required?: boolean
  children: ReactNode
  className?: string
  hint?: string
}) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 block text-[12.5px] font-semibold text-foreground">
        {label}
        {required && <span className="ml-0.5 text-danger">*</span>}
      </span>
      {children}
      {hint && <span className="mt-1.5 block text-[11.5px] text-muted">{hint}</span>}
    </label>
  )
}

export const inputClass =
  "h-11 w-full rounded-xl border border-line bg-card px-3.5 text-sm text-foreground shadow-soft outline-none transition placeholder:text-muted/70 focus:border-primary/70 focus:ring-4 focus:ring-primary/10"
