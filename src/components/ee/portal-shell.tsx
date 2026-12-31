"use client"

import { ReactNode, useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Bell, ChevronDown, LogOut, Menu, Search, Settings, X } from "lucide-react"
import { Logo } from "@/components/ee/logo"
import { PortalThemeProvider, ThemeToggle } from "@/components/ee/portal-theme"
import { useMarketplace } from "@/context/marketplace-context"
import { useTranslation } from "@/i18n-context"
import { useCurrency } from "@/components/ee/currency-preference"
import {
  PORTAL_LABELS,
  PORTAL_NAV,
  findActiveLeaf,
  isBranch,
  navKey,
  type PortalKey,
} from "@/lib/portal-nav"
import { cn } from "@/lib/utils"

export type { PortalKey }

interface PortalConfig {
  role: string
  badge?: string
  promo?: { titleKey: string; bodyKey: string; ctaKey: string; href: string; image?: string }
  notificationsHref: string
  settingsHref: string
}

const portals: Record<PortalKey, PortalConfig> = {
  owner: {
    role: "Property Owner",
    badge: "Verified Owner",
    promo: {
      titleKey: "portalPromoOwnerTitle",
      bodyKey: "portalPromoOwnerBody",
      ctaKey: "portalPromoOwnerCta",
      href: "/owner/add-property",
      image: "/images/apartment.png",
    },
    notificationsHref: "/owner/approvals",
    settingsHref: "/owner/settings",
  },
  agent: {
    role: "Verified Agent",
    badge: "Professional",
    promo: {
      titleKey: "portalPromoAgentTitle",
      bodyKey: "portalPromoAgentBody",
      ctaKey: "portalPromoAgentCta",
      href: "/agent/subscription",
    },
    notificationsHref: "/agent/leads",
    settingsHref: "/agent/settings",
  },
  admin: {
    role: "Platform Admin",
    badge: "Super Admin",
    promo: {
      titleKey: "portalPromoAdminTitle",
      bodyKey: "portalPromoAdminBody",
      ctaKey: "portalPromoAdminCta",
      href: "/customer",
    },
    notificationsHref: "/admin/notifications",
    settingsHref: "/admin/settings",
  },
  agency: {
    role: "Agency Account",
    badge: "SuperAgent",
    promo: {
      titleKey: "portalPromoAgencyTitle",
      bodyKey: "portalPromoAgencyBody",
      ctaKey: "portalPromoAgencyCta",
      href: "/agency/plans",
    },
    notificationsHref: "/admin/notifications",
    settingsHref: "/agency/settings",
  },
  customer: {
    role: "Customer Account",
    badge: "Verified Buyer",
    promo: {
      titleKey: "portalPromoCustomerTitle",
      bodyKey: "portalPromoCustomerBody",
      ctaKey: "portalPromoCustomerCta",
      href: "/messages",
    },
    notificationsHref: "/customer/notifications",
    settingsHref: "/customer/settings",
  },
  tenant: {
    role: "Tenant",
    badge: "Active Lease",
    notificationsHref: "/tenant/payments",
    settingsHref: "/tenant/settings",
  },
}

const ROLE_LABELS: Record<string, string> = {
  buyer: "Customer Account",
  owner: "Property Owner",
  agent: "Verified Agent",
  developer: "Developer",
  admin: "Platform Admin",
}

function Monogram({ name, size = 44 }: { name?: string | null; size?: number }) {
  const initial = name?.trim().slice(0, 1).toUpperCase()
  return (
    <span
      aria-hidden="true"
      className="grid shrink-0 place-items-center rounded-full ee-bg-gold font-display font-extrabold text-[#2a1c05] shadow-gold ring-2 ring-cream/15"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.4) }}
    >
      {initial ?? "·"}
    </span>
  )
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
  const { user } = useMarketplace()
  const { language, setLanguage, t } = useTranslation()
  const { currency, setCurrency } = useCurrency()
  const config = portals[portal]
  const groups = PORTAL_NAV[portal]
  const activeLeaf = findActiveLeaf(portal, pathname)

  const roleLabel = user ? (ROLE_LABELS[user.role] ?? config.role) : config.role
  const badge =
    user?.kycStatus === "verified" ? config.badge : user?.isVerified ? "Verified" : undefined
  const portalLabel = t(navKey(PORTAL_LABELS[portal]))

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
      <div className="portal-root min-h-screen bg-background lg:pl-[280px]">
        <aside
          aria-label={t("portalNavigationAria", { portal: portalLabel })}
          className={cn(
            "fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col overflow-hidden ee-bg-brand text-cream shadow-lift transition-transform duration-300 ease-out lg:translate-x-0",
            open ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-60"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)",
              backgroundSize: "48px 48px",
              maskImage: "linear-gradient(to bottom, #000 0%, transparent 70%)",
              WebkitMaskImage: "linear-gradient(to bottom, #000 0%, transparent 70%)",
            }}
          />

          <div className="relative flex items-center justify-between px-5 pb-4 pt-6">
            <Logo tone="light" />
            <button
              aria-label={t("portalCloseNavigation")}
              className="grid h-9 w-9 place-items-center rounded-full text-cream/70 transition hover:bg-cream/10 hover:text-cream lg:hidden"
              onClick={() => setOpen(false)}
              type="button"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="relative mx-4 mb-4 flex items-center gap-3 rounded-2xl border border-cream/10 bg-cream/[0.07] p-3 backdrop-blur-md">
            <Monogram name={user?.name} size={44} />
            <div className="min-w-0">
              {user?.agency && <p className="truncate text-[11px] font-semibold text-gold-bright">{user.agency}</p>}
              {user ? (
                <p className="truncate text-[13.5px] font-bold leading-tight">{user.name}</p>
              ) : (
                <span aria-hidden="true" className="block h-3.5 w-24 animate-pulse rounded-full bg-cream/15" />
              )}
              <p className="truncate text-[11px] text-cream/60">{t(navKey(roleLabel))}</p>
              {badge && (
                <span className="mt-1.5 inline-flex items-center rounded-full ee-bg-gold px-2 py-0.5 text-[10px] font-bold text-[#2a1c05]">
                  {t(navKey(badge))}
                </span>
              )}
            </div>
          </div>

          <nav aria-label={t("portalPrimaryAria", { portal: portalLabel })} className="ee-scroll relative flex-1 overflow-y-auto px-3 pb-3">
            {groups.map((group) => (
              <div className="mb-4" key={group.label}>
                <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-cream/35">
                  {t(navKey(group.label))}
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
                              "flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[13px] font-medium transition-all duration-200",
                              isActive
                                ? "ee-bg-gold font-semibold text-[#231706] shadow-gold"
                                : "text-cream/70 hover:bg-cream/[0.08] hover:text-cream"
                            )}
                            href={item.href}
                          >
                            <Icon className="h-[17px] w-[17px] shrink-0" strokeWidth={isActive ? 2.3 : 1.9} />
                            <span className="flex-1 truncate">{t(navKey(item.label))}</span>
                            {item.badge !== undefined && (
                              <span
                                className={cn(
                                  "rounded-full px-2 py-0.5 text-[10px] font-bold leading-4",
                                  isActive ? "bg-[#231706]/10 text-[#231706]" : "bg-gold text-[#231706]"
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
                            "flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-[13px] font-medium transition-all duration-200",
                            childActive
                              ? "bg-cream/[0.1] text-cream"
                              : "text-cream/70 hover:bg-cream/[0.08] hover:text-cream"
                          )}
                          onClick={() => toggleBranch(item.label)}
                          type="button"
                        >
                          <Icon className="h-[17px] w-[17px] shrink-0" strokeWidth={childActive ? 2.3 : 1.9} />
                          <span className="flex-1 truncate">{t(navKey(item.label))}</span>
                          <ChevronDown
                            aria-hidden="true"
                            className={cn("h-4 w-4 shrink-0 text-cream/45 transition-transform duration-200", isOpen && "rotate-180")}
                          />
                        </button>
                        {isOpen && (
                          <ul className="ml-5 mt-1 space-y-0.5 border-l border-cream/10 pl-3" id={panelId}>
                            {item.children.map((child) => {
                              const isActive = activeLeaf?.href === child.href
                              const ChildIcon = child.icon
                              return (
                                <li key={child.href}>
                                  <Link
                                    aria-current={isActive ? "page" : undefined}
                                    className={cn(
                                      "flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[12.5px] font-medium transition-all duration-200",
                                      isActive
                                        ? "ee-bg-gold font-semibold text-[#231706]"
                                        : "text-cream/65 hover:bg-cream/[0.08] hover:text-cream"
                                    )}
                                    href={child.href}
                                  >
                                    <ChildIcon className="h-4 w-4 shrink-0" strokeWidth={isActive ? 2.3 : 1.8} />
                                    <span className="flex-1 truncate">{t(navKey(child.label))}</span>
                                    {child.badge !== undefined && (
                                      <span
                                        className={cn(
                                          "rounded-full px-1.5 py-0.5 text-[9.5px] font-bold leading-3.5",
                                          isActive ? "bg-[#231706]/10 text-[#231706]" : "bg-gold text-[#231706]"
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
            <div className="relative mx-4 mb-3 hidden overflow-hidden rounded-2xl border border-cream/10 bg-cream/[0.07] p-3 backdrop-blur-md [@media(min-height:960px)]:block">
              {config.promo.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img alt="" className="mb-3 h-24 w-full rounded-xl object-cover" src={config.promo.image} />
              )}
              <p className="font-display text-[14px] font-bold">{t(config.promo.titleKey)}</p>
              <p className="mt-1 text-[11.5px] leading-4 text-cream/65">{t(config.promo.bodyKey)}</p>
              <Link className="ee-btn ee-btn-gold mt-3 h-9 w-full text-[12.5px]" href={config.promo.href}>
                {t(config.promo.ctaKey)}
              </Link>
            </div>
          )}

          <div className="relative mx-4 mb-3 flex items-center gap-2 sm:hidden">
            <button
              aria-label={t(language === "en" ? "portalSwitchToAmharic" : "portalSwitchToEnglish")}
              className="inline-flex h-9 flex-1 items-center justify-center gap-1 rounded-full border border-cream/15 bg-cream/[0.07] px-3 text-[12px] font-semibold text-cream"
              onClick={() => setLanguage(language === "en" ? "am" : "en")}
              type="button"
            >
              {language === "en" ? "EN" : "አማ"}
              <ChevronDown className="h-3.5 w-3.5 text-cream/50" />
            </button>
            <button
              aria-label={t("portalCurrencyAria", { currency, next: currency === "ETB" ? "USD" : "ETB" })}
              className="inline-flex h-9 flex-1 items-center justify-center gap-1 rounded-full border border-cream/15 bg-cream/[0.07] px-3 text-[12px] font-semibold text-cream"
              onClick={() => setCurrency(currency === "ETB" ? "USD" : "ETB")}
              type="button"
            >
              {currency}
              <ChevronDown className="h-3.5 w-3.5 text-cream/50" />
            </button>
          </div>

          <Link
            className="relative mx-4 mb-4 flex items-center gap-2.5 rounded-2xl px-2.5 py-2 text-[12.5px] font-medium text-cream/60 transition hover:bg-cream/[0.08] hover:text-cream"
            href="/"
          >
            <LogOut className="h-4 w-4" />
            {t("portalBackToMarketplace")}
          </Link>
        </aside>

        {open && (
          <button
            aria-label={t("portalCloseNavigationOverlay")}
            className="fixed inset-0 z-40 bg-forest/60 backdrop-blur-sm lg:hidden"
            onClick={() => setOpen(false)}
            type="button"
          />
        )}

        <header className="sticky top-0 z-30 border-b border-line/70 bg-card/80 backdrop-blur-xl">
          <div className="flex h-[68px] items-center gap-2.5 px-4 lg:px-8">
            <button
              aria-label={t("portalOpenNavigation")}
              className="grid h-10 w-10 place-items-center rounded-full border border-line/70 bg-card text-foreground transition hover:border-primary/40 lg:hidden"
              onClick={() => setOpen(true)}
              type="button"
            >
              <Menu className="h-5 w-5" />
            </button>
            <form
              action="/search"
              className="hidden h-11 min-w-0 flex-1 items-center gap-2.5 rounded-full border border-line/70 bg-surface/70 px-4 transition focus-within:border-primary/40 focus-within:bg-card sm:flex sm:max-w-xl"
              role="search"
            >
              <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-muted" />
              <label className="sr-only" htmlFor="portal-search">{t("portalSearchLabel")}</label>
              <input
                className="w-full bg-transparent text-[13px] outline-none placeholder:text-muted/80"
                id="portal-search"
                name="q"
                placeholder={t("portalSearchPlaceholder")}
              />
            </form>
            <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
              <button
                aria-label={t(language === "en" ? "portalSwitchToAmharic" : "portalSwitchToEnglish")}
                className="hidden h-10 items-center gap-1 rounded-full border border-line/70 bg-card/70 px-3 text-[12px] font-semibold text-foreground transition hover:border-primary/40 sm:inline-flex"
                onClick={() => setLanguage(language === "en" ? "am" : "en")}
                type="button"
              >
                {language === "en" ? "EN" : "አማ"}
                <ChevronDown className="h-3.5 w-3.5 text-muted" />
              </button>
              <button
                aria-label={t("portalCurrencyAria", { currency, next: currency === "ETB" ? "USD" : "ETB" })}
                className="hidden h-10 items-center gap-1 rounded-full border border-line/70 bg-card/70 px-3 text-[12px] font-semibold text-foreground transition hover:border-primary/40 sm:inline-flex"
                onClick={() => setCurrency(currency === "ETB" ? "USD" : "ETB")}
                type="button"
              >
                {currency}
                <ChevronDown className="h-3.5 w-3.5 text-muted" />
              </button>
              <ThemeToggle className="h-10 w-10 rounded-full border-line/70 bg-card/70" />
              <Link
                aria-label={t(navKey("Notifications"))}
                className="relative grid h-10 w-10 place-items-center rounded-full border border-line/70 bg-card/70 text-foreground transition hover:border-primary/40 hover:text-primary"
                href={config.notificationsHref}
              >
                <Bell className="h-[18px] w-[18px]" />
                <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-danger ring-2 ring-card" />
              </Link>
              <Link
                aria-label={t("portalAccountSettings")}
                className="ml-1 flex items-center gap-2.5 rounded-full py-1 pl-1 pr-2 transition hover:bg-surface"
                href={config.settingsHref}
              >
                <Monogram name={user?.name} size={36} />
                <span className="hidden leading-tight md:block">
                  <span className="block max-w-[140px] truncate text-[13px] font-bold text-foreground">
                    {user?.name ?? "\u00a0"}
                  </span>
                  <span className="block text-[11px] text-muted">{t(navKey(roleLabel))}</span>
                </span>
                <Settings aria-hidden="true" className="hidden h-4 w-4 text-muted md:block" />
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1360px] px-4 py-7 lg:px-8 lg:py-8">{children}</main>
      </div>
    </PortalThemeProvider>
  )
}
