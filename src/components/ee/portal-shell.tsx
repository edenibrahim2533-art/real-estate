"use client"

import { ReactNode, useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Bell, ChevronDown, LogOut, Menu, Search, Settings, X } from "lucide-react"
import { Logo } from "@/components/ee/logo"
import { PortalThemeProvider, ThemeToggle } from "@/components/ee/portal-theme"
import { Avatar } from "@/components/ee/ui"
import {
  PORTAL_NAV,
  findActiveLeaf,
  isBranch,
  type PortalKey,
} from "@/lib/portal-nav"
import { cn } from "@/lib/utils"

export type { PortalKey }

interface PortalConfig {
  profile: { name: string; role: string; badge?: string; avatar: string; org?: string }
  promo?: { title: string; body: string; cta: string; href: string; image?: string }
  notificationsHref: string
  settingsHref: string
}

const portals: Record<PortalKey, PortalConfig> = {
  owner: {
    profile: { name: "Abebe Kebede", role: "Property Owner", badge: "Verified Owner", avatar: "/images/avatar-owner.png" },
    promo: {
      title: "List More Properties",
      body: "Reach verified buyers and tenants across Ethiopia.",
      cta: "List Property",
      href: "/owner/add-property",
      image: "/images/apartment.png",
    },
    notificationsHref: "/owner/approvals",
    settingsHref: "/owner/settings",
  },
  agent: {
    profile: { name: "Abebe Tesfaye", role: "Verified Agent", badge: "Professional", avatar: "/images/avatar-owner.png" },
    promo: {
      title: "Upgrade to SuperAgent",
      body: "Higher visibility, more leads and featured listings.",
      cta: "View Plans",
      href: "/agent/subscription",
    },
    notificationsHref: "/agent/leads",
    settingsHref: "/agent/settings",
  },
  admin: {
    profile: { name: "Eden Ibrahim", role: "Platform Admin", badge: "Super Admin", avatar: "/images/avatar-customer.png" },
    promo: {
      title: "Low-Bandwidth Mode",
      body: "Optimized for slow internet. Core features available offline.",
      cta: "Customer view",
      href: "/customer",
    },
    notificationsHref: "/admin/notifications",
    settingsHref: "/admin/settings",
  },
  agency: {
    profile: {
      name: "Tigist Bekele",
      role: "Agency Account",
      badge: "SuperAgent",
      avatar: "/images/avatar-agent.png",
      org: "Abyssinia Realty",
    },
    promo: {
      title: "Upgrade & Grow",
      body: "Get more leads, higher visibility and priority support.",
      cta: "View Plans",
      href: "/agency/plans",
    },
    notificationsHref: "/admin/notifications",
    settingsHref: "/agency/settings",
  },
  customer: {
    profile: { name: "Daniel Bekele", role: "Customer Account", badge: "Verified Buyer", avatar: "/images/avatar-customer.png" },
    promo: {
      title: "Need Help?",
      body: "Chat with a verified EthioEstate advisor about viewings, offers or payments.",
      cta: "Chat with support",
      href: "/messages",
    },
    notificationsHref: "/customer/notifications",
    settingsHref: "/customer/settings",
  },
  tenant: {
    profile: { name: "Selam Bekele", role: "Tenant", badge: "Active Lease", avatar: "/images/avatar-agent.png" },
    notificationsHref: "/tenant/payments",
    settingsHref: "/tenant/settings",
  },
}

export function PortalShell({
  portal,
  children,
}: {
  portal: PortalKey
  /** Kept for backwards compatibility with older pages; active state is derived from the URL. */
  active?: string
  children: ReactNode
}) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const config = portals[portal]
  const groups = PORTAL_NAV[portal]
  const activeLeaf = findActiveLeaf(portal, pathname)

  const branchesContainingActive = groups
    .flatMap((group) => group.items)
    .filter(isBranch)
    .filter((branch) => branch.children.some((child) => child.href === activeLeaf?.href))
    .map((branch) => branch.label)

  const [expanded, setExpanded] = useState<string[]>(branchesContainingActive)

  useEffect(() => {
    setOpen(false)
    setExpanded((current) => {
      const next = new Set(current)
      branchesContainingActive.forEach((label) => next.add(label))
      return [...next]
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  const toggleBranch = (label: string) =>
    setExpanded((current) => (current.includes(label) ? current.filter((item) => item !== label) : [...current, label]))

  return (
    <PortalThemeProvider>
      <div className="portal-root min-h-screen bg-background lg:pl-[272px]">
        <aside
          aria-label={`${portal} navigation`}
          className={cn(
            "fixed inset-y-0 left-0 z-50 flex w-[272px] flex-col bg-gradient-to-b from-forest via-deep to-[#0b3024] text-cream transition-transform duration-200 lg:translate-x-0",
            open ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <div className="flex items-center justify-between px-5 pb-4 pt-5">
            <Logo tone="light" />
            <button
              aria-label="Close navigation"
              className="grid h-9 w-9 place-items-center rounded-lg text-cream/70 hover:bg-cream/10 lg:hidden"
              onClick={() => setOpen(false)}
              type="button"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mx-4 mb-3 flex items-center gap-3 rounded-2xl border border-cream/10 bg-cream/[0.07] p-3">
            <Avatar alt={config.profile.name} size={44} src={config.profile.avatar} ring={false} />
            <div className="min-w-0">
              {config.profile.org && (
                <p className="truncate text-[11px] font-semibold text-gold">{config.profile.org}</p>
              )}
              <p className="truncate text-[13.5px] font-bold leading-tight">{config.profile.name}</p>
              <p className="truncate text-[11px] text-cream/65">{config.profile.role}</p>
              {config.profile.badge && (
                <span className="mt-1.5 inline-flex items-center rounded-full bg-gold px-2 py-0.5 text-[10px] font-bold text-deep">
                  {config.profile.badge}
                </span>
              )}
            </div>
          </div>

          <nav aria-label={`${portal} primary`} className="ee-scroll flex-1 overflow-y-auto px-3 pb-3">
            {groups.map((group) => (
              <div className="mb-4" key={group.label}>
                <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-cream/40">
                  {group.label}
                </p>
                <ul className="space-y-0.5">
                  {group.items.map((item) => {
                    if (!isBranch(item)) {
                      const isActive = activeLeaf?.href === item.href
                      const Icon = item.icon
                      return (
                        <li key={item.href}>
                          <Link
                            aria-current={isActive ? "page" : undefined}
                            className={cn(
                              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition",
                              isActive
                                ? "bg-gradient-to-r from-[#f3e4bd] to-[#e6c67f] text-deep shadow-[0_10px_24px_-14px_rgba(0,0,0,0.7)]"
                                : "text-cream/75 hover:bg-cream/10 hover:text-cream"
                            )}
                            href={item.href}
                          >
                            <Icon className="h-[17px] w-[17px] shrink-0" strokeWidth={isActive ? 2.3 : 1.9} />
                            <span className="flex-1 truncate">{item.label}</span>
                            {item.badge !== undefined && (
                              <span
                                className={cn(
                                  "rounded-full px-2 py-0.5 text-[10px] font-bold leading-4",
                                  isActive ? "bg-deep/10 text-deep" : "bg-gold text-deep"
                                )}
                              >
                                {item.badge}
                              </span>
                            )}
                          </Link>
                        </li>
                      )
                    }

                    const Icon = item.icon
                    const isOpen = expanded.includes(item.label)
                    const childActive = item.children.some((child) => child.href === activeLeaf?.href)
                    const panelId = `nav-${portal}-${item.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`
                    return (
                      <li key={item.label}>
                        <button
                          aria-controls={panelId}
                          aria-expanded={isOpen}
                          className={cn(
                            "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13px] font-medium transition",
                            childActive
                              ? "bg-cream/10 text-cream"
                              : "text-cream/75 hover:bg-cream/10 hover:text-cream"
                          )}
                          onClick={() => toggleBranch(item.label)}
                          type="button"
                        >
                          <Icon className="h-[17px] w-[17px] shrink-0" strokeWidth={childActive ? 2.3 : 1.9} />
                          <span className="flex-1 truncate">{item.label}</span>
                          <ChevronDown
                            aria-hidden="true"
                            className={cn("h-4 w-4 shrink-0 text-cream/50 transition-transform", isOpen && "rotate-180")}
                          />
                        </button>
                        {isOpen && (
                          <ul className="mt-0.5 space-y-0.5 border-l border-cream/10 pl-3 ml-5" id={panelId}>
                            {item.children.map((child) => {
                              const isActive = activeLeaf?.href === child.href
                              const ChildIcon = child.icon
                              return (
                                <li key={child.href}>
                                  <Link
                                    aria-current={isActive ? "page" : undefined}
                                    className={cn(
                                      "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[12.5px] font-medium transition",
                                      isActive
                                        ? "bg-gradient-to-r from-[#f3e4bd] to-[#e6c67f] text-deep"
                                        : "text-cream/70 hover:bg-cream/10 hover:text-cream"
                                    )}
                                    href={child.href}
                                  >
                                    <ChildIcon className="h-4 w-4 shrink-0" strokeWidth={isActive ? 2.3 : 1.8} />
                                    <span className="flex-1 truncate">{child.label}</span>
                                    {child.badge !== undefined && (
                                      <span
                                        className={cn(
                                          "rounded-full px-1.5 py-0.5 text-[9.5px] font-bold leading-3.5",
                                          isActive ? "bg-deep/10 text-deep" : "bg-gold text-deep"
                                        )}
                                      >
                                        {child.badge}
                                      </span>
                                    )}
                                  </Link>
                                </li>
                              )
                            })}
                          </ul>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </nav>

          {config.promo && (
            <div className="mx-4 mb-3 hidden overflow-hidden rounded-2xl border border-cream/10 bg-gradient-to-b from-white/10 to-transparent p-3 [@media(min-height:960px)]:block">
              {config.promo.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img alt="" className="mb-2.5 h-24 w-full rounded-xl object-cover" src={config.promo.image} />
              )}
              <p className="font-display text-[14px] font-bold">{config.promo.title}</p>
              <p className="mt-1 text-[11.5px] leading-4 text-cream/65">{config.promo.body}</p>
              <Link
                className="mt-2.5 inline-flex h-9 w-full items-center justify-center rounded-xl bg-gold text-[12.5px] font-bold text-deep transition hover:bg-[#e2b053]"
                href={config.promo.href}
              >
                {config.promo.cta}
              </Link>
            </div>
          )}

          <Link
            className="mx-4 mb-4 flex items-center gap-2.5 rounded-xl px-2 py-2 text-[12.5px] font-medium text-cream/65 transition hover:bg-cream/10 hover:text-cream"
            href="/"
          >
            <LogOut className="h-4 w-4" />
            Back to marketplace
          </Link>
        </aside>

        {open && (
          <button
            aria-label="Close navigation overlay"
            className="fixed inset-0 z-40 bg-black/45 lg:hidden"
            onClick={() => setOpen(false)}
            type="button"
          />
        )}

        <header className="sticky top-0 z-30 border-b border-line bg-card/95 backdrop-blur">
          <div className="flex h-16 items-center gap-3 px-4 lg:px-8">
            <button
              aria-label="Open navigation"
              className="grid h-10 w-10 place-items-center rounded-xl border border-line text-foreground lg:hidden"
              onClick={() => setOpen(true)}
              type="button"
            >
              <Menu className="h-5 w-5" />
            </button>
            <form
              action="/search"
              className="hidden h-10 min-w-0 flex-1 items-center gap-2 rounded-full border border-line bg-surface px-4 sm:flex sm:max-w-xl"
              role="search"
            >
              <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-muted" />
              <label className="sr-only" htmlFor="portal-search">Search EthioEstate</label>
              <input
                className="w-full bg-transparent text-[13px] outline-none placeholder:text-muted/80"
                id="portal-search"
                name="q"
                placeholder="Search properties, locations, or agents..."
              />
            </form>
            <div className="ml-auto flex items-center gap-2">
              <span className="hidden h-9 items-center gap-1 rounded-lg border border-line px-2.5 text-[12px] font-semibold sm:inline-flex">
                EN
                <ChevronDown className="h-3.5 w-3.5 text-muted" />
              </span>
              <span className="hidden h-9 items-center rounded-lg border border-line px-2.5 text-[12px] font-semibold sm:inline-flex">
                ETB
              </span>
              <ThemeToggle />
              <Link
                aria-label="Notifications"
                className="relative grid h-9 w-9 place-items-center rounded-lg border border-line text-foreground hover:bg-surface"
                href={config.notificationsHref}
              >
                <Bell className="h-[18px] w-[18px]" />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-danger" />
              </Link>
              <Link
                aria-label="Account settings"
                className="ml-1 flex items-center gap-2.5"
                href={config.settingsHref}
              >
                <Avatar alt={config.profile.name} size={36} src={config.profile.avatar} ring={false} />
                <span className="hidden leading-tight md:block">
                  <span className="block text-[13px] font-bold text-foreground">{config.profile.name}</span>
                  <span className="block text-[11px] text-muted">{config.profile.role}</span>
                </span>
                <Settings aria-hidden="true" className="hidden h-4 w-4 text-muted md:block" />
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1360px] px-4 py-6 lg:px-8">{children}</main>
      </div>
    </PortalThemeProvider>
  )
}
