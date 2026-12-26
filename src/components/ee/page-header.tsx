"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowLeft, ChevronRight, Home } from "lucide-react"
import { buildTrail, PORTAL_LABELS, type Crumb, type PortalKey } from "@/lib/portal-nav"
import { cn } from "@/lib/utils"

export interface HeaderTab {
  label: string
  href: string
  active?: boolean
  count?: string | number
}

export function PageBreadcrumbs({ portal, trail }: { portal: PortalKey; trail?: Crumb[] }) {
  const pathname = usePathname()
  const crumbs = buildTrail(portal, pathname, trail)
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1.5 text-[12px] text-muted">
        <li>
          <Link
            aria-label="Marketplace home"
            className="grid h-6 w-6 place-items-center rounded-full bg-surface/80 transition hover:bg-brandsoft hover:text-primary"
            href="/"
          >
            <Home className="h-3.5 w-3.5" />
          </Link>
        </li>
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1
          return (
            <li className="flex items-center gap-1.5" key={`${crumb.label}-${index}`}>
              <ChevronRight aria-hidden="true" className="h-3.5 w-3.5 text-muted/50" />
              {isLast || !crumb.href ? (
                <span aria-current={isLast ? "page" : undefined} className={cn(isLast && "font-semibold text-foreground")}>
                  {crumb.label}
                </span>
              ) : (
                <Link className="transition hover:text-primary" href={crumb.href}>
                  {crumb.label}
                </Link>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

export function PageHeader({
  portal,
  title,
  description,
  eyebrow,
  actions,
  tabs,
  trail,
  back,
}: {
  portal: PortalKey
  title: string
  description?: string
  eyebrow?: string
  actions?: React.ReactNode
  tabs?: HeaderTab[]
  trail?: Crumb[]
  back?: { href: string; label: string }
}) {
  const pathname = usePathname()
  const crumbs = buildTrail(portal, pathname, trail)
  const parent = crumbs
    .slice(1)
    .reverse()
    .find((crumb) => crumb.href && crumb.href !== pathname && crumb.label !== crumbs[crumbs.length - 1].label)
  const backTarget =
    back ?? (parent?.href ? { href: parent.href, label: parent.label } : { href: `/${portal}`, label: "Dashboard" })
  const eyebrowText = eyebrow ?? PORTAL_LABELS[portal]

  return (
    <header className="mb-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <PageBreadcrumbs portal={portal} trail={trail} />
        {backTarget && (
          <Link className="ee-btn ee-btn-ghost h-9 px-3.5 text-[12px]" href={backTarget.href}>
            <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
            Back to {backTarget.label}
          </Link>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0 max-w-3xl">
          {eyebrowText && (
            <p className="inline-flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.2em] text-goldink">
              <span aria-hidden="true" className="h-px w-6 bg-gradient-to-r from-transparent to-gold" />
              {eyebrowText}
            </p>
          )}
          <h1 className="mt-1.5 font-display text-[28px] font-extrabold leading-[1.05] text-foreground sm:text-[34px]">
            {title}
          </h1>
          {description && <p className="mt-2 text-[13.5px] leading-6 text-muted">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>

      {tabs && tabs.length > 0 && (
        <nav
          aria-label="Related views"
          className="no-scrollbar mt-5 flex gap-1 overflow-x-auto rounded-full border border-line/70 bg-card/80 p-1.5 shadow-soft backdrop-blur"
        >
          {tabs.map((tab) => {
            const active = tab.active ?? pathname === tab.href
            return (
              <Link
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-4 text-[12.5px] font-semibold transition-all duration-300",
                  active ? "bg-deep text-cream shadow-pill" : "text-foreground/70 hover:bg-surface hover:text-foreground"
                )}
                href={tab.href}
                key={tab.href + tab.label}
              >
                {tab.label}
                {tab.count !== undefined && (
                  <span
                    className={cn(
                      "rounded-full px-1.5 text-[10px] font-bold",
                      active ? "bg-cream/20 text-cream" : "bg-surface text-muted"
                    )}
                  >
                    {tab.count}
                  </span>
                )}
              </Link>
            )
          })}
        </nav>
      )}
    </header>
  )
}

/** Route-level tabs with highlight derived from the current pathname. */
export function RouteTabs({ tabs }: { tabs: Array<{ label: string; href: string }> }) {
  const pathname = usePathname()
  const best = tabs
    .filter((tab) => pathname === tab.href)
    .sort((a, b) => b.href.length - a.href.length)[0]
  return (
    <nav
      aria-label="Section navigation"
      className="no-scrollbar mb-6 flex gap-1 overflow-x-auto rounded-full border border-line/70 bg-card/80 p-1.5 shadow-soft backdrop-blur"
    >
      {tabs.map((tab) => {
        const active = best?.href === tab.href
        return (
          <Link
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex h-9 shrink-0 items-center rounded-full px-4 text-[12.5px] font-semibold transition-all duration-300",
              active ? "bg-deep text-cream shadow-pill" : "text-foreground/70 hover:bg-surface hover:text-foreground"
            )}
            href={tab.href}
            key={tab.href}
          >
            {tab.label}
          </Link>
        )
      })}
    </nav>
  )
}
