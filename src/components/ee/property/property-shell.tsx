"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  ArrowRight,
  Bell,
  Building2,
  Check,
  ChevronDown,
  CreditCard,
  FileSignature,
  Heart,
  House,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Search,
  Settings,
  UserRound,
  Users,
  X,
  type LucideIcon,
} from "lucide-react"
import { Logo, LogoMark } from "@/components/ee/logo"
import { PortalThemeProvider, ThemeToggle } from "@/components/ee/portal-theme"
import { useMarketplace } from "@/context/marketplace-context"
import { useTranslation } from "@/i18n-context"
import type { Notification } from "@/lib/data-store"
import { cn } from "@/lib/utils"

interface NavItem {
  labelKey: string
  href: string
  icon: LucideIcon
  badge?: number
  isActive: (pathname: string) => boolean
}

const navItems: NavItem[] = [
  { labelKey: "psHome", href: "/", icon: House, isActive: (pathname) => pathname === "/" },
  {
    labelKey: "psProperties",
    href: "/search",
    icon: Building2,
    isActive: (pathname) => pathname === "/search" || pathname.startsWith("/properties"),
  },
  { labelKey: "psAgents", href: "/agents", icon: Users, isActive: (pathname) => pathname.startsWith("/agents") },
  { labelKey: "psMapView", href: "/map", icon: MapPin, isActive: () => false },
  { labelKey: "psFavorites", href: "/saved", icon: Heart, isActive: (pathname) => pathname.startsWith("/saved") },
  {
    labelKey: "psMessages",
    href: "/messages",
    icon: MessageSquare,
    isActive: (pathname) => pathname.startsWith("/messages"),
  },
  { labelKey: "psContracts", href: "/contracts", icon: FileSignature, isActive: (pathname) => pathname.startsWith("/contracts") },
  { labelKey: "psPayments", href: "/customer/transactions", icon: CreditCard, isActive: () => false },
  { labelKey: "psProfile", href: "/customer", icon: UserRound, isActive: (pathname) => pathname === "/customer" },
  { labelKey: "psSettings", href: "/customer/settings", icon: Settings, isActive: () => false },
]

const cities = ["Addis Ababa", "Adama", "Bishoftu", "Hawassa", "Bahir Dar"]

type MenuKey = "city" | "notifications" | "account" | null

export function PropertyShell({ children }: { children: ReactNode }) {
  const { language, setLanguage, t } = useTranslation()
  const pathname = usePathname()
  const { user, logout } = useMarketplace()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [openMenu, setOpenMenu] = useState<MenuKey>(null)
  const menuRootRef = useRef<HTMLDivElement>(null)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const unread = notifications.filter((item) => !item.read).length
  const toneDot: Record<string, string> = {
    inquiry: "bg-info",
    appointment: "bg-info",
    kyc: "bg-gold",
    system: "bg-gold",
    lease: "bg-ok",
    payment: "bg-ok",
    offer: "bg-gold",
    review: "bg-info",
    chat: "bg-info",
    reservation: "bg-ok",
    agent: "bg-gold",
    subscription: "bg-gold",
  }

  useEffect(() => {
    if (!user) {
      setNotifications([])
      return
    }
    let active = true
    fetch("/api/notifications")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { notifications?: Notification[] } | null) => {
        if (active) setNotifications(Array.isArray(data?.notifications) ? data.notifications.slice(0, 5) : [])
      })
      .catch(() => {
        if (active) setNotifications([])
      })
    return () => {
      active = false
    }
  }, [user])

  useEffect(() => {
    setDrawerOpen(false)
    setOpenMenu(null)
  }, [pathname])

  useEffect(() => {
    if (!openMenu) return
    const onPointerDown = (event: PointerEvent) => {
      if (menuRootRef.current && !menuRootRef.current.contains(event.target as Node)) setOpenMenu(null)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenMenu(null)
    }
    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [openMenu])

  useEffect(() => {
    if (!drawerOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false)
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [drawerOpen])

  return (
    <PortalThemeProvider>
      <div className="portal-root min-h-screen bg-background lg:pl-[248px]">
        <aside
          aria-label={t("psNavLabel")}
          className={cn(
            "fixed inset-y-0 left-0 z-[70] flex w-[248px] flex-col bg-gradient-to-b from-[#0f3d2d] via-[#0b3024] to-[#082419] text-cream transition-transform duration-200 lg:translate-x-0",
            drawerOpen ? "translate-x-0" : "-translate-x-full"
          )}
          id="property-sidebar"
        >
          <div className="flex items-start justify-between px-4 pb-3 pt-5">
            <Link aria-label={t("psNavLabel")} className="flex items-center gap-2.5" href="/">
              <LogoMark className="h-11 w-11 shrink-0" />
              <span className="leading-none">
                <span className="block font-display text-[22px] font-extrabold tracking-tight text-cream">EthioEstate</span>
                <span className="mt-1 block text-[10px] font-medium tracking-wide text-cream/65">
                  {t("psTagline")}
                </span>
              </span>
            </Link>
            <button
              aria-label={t("psCloseNav")}
              className="grid h-9 w-9 place-items-center rounded-lg text-cream/70 hover:bg-cream/10 lg:hidden"
              onClick={() => setDrawerOpen(false)}
              type="button"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form
            action="/search"
            className="mx-3 mb-2 flex h-11 items-center gap-2 rounded-xl border border-cream/15 bg-cream/10 px-3 lg:hidden"
            role="search"
          >
            <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-cream/70" />
            <label className="sr-only" htmlFor="drawer-search">
              {t("psSearchProperties")}
            </label>
            <input
              className="w-full bg-transparent text-[13px] text-cream outline-none placeholder:text-cream/55"
              id="drawer-search"
              name="q"
              placeholder={t("psSearchPlaceholder")}
            />
          </form>

          <nav aria-label={t("psPrimary")} className="ee-scroll flex-1 overflow-y-auto px-3 pb-3 pt-2">
            <ul className="space-y-1">
              {navItems.map((item) => {
                const active = item.isActive(pathname)
                const Icon = item.icon
                return (
                  <li key={item.labelKey}>
                    <Link
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex h-11 items-center gap-3 rounded-xl px-3 text-[13.5px] font-semibold transition",
                        active
                          ? "bg-gradient-to-r from-[#f4e5bd] to-[#e6c171] text-[#123c2c] shadow-[0_10px_24px_-14px_rgba(0,0,0,0.7)]"
                          : "text-cream/80 hover:bg-cream/10 hover:text-cream"
                      )}
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                    >
                      <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={active ? 2.4 : 1.9} />
                      <span className="flex-1">{t(item.labelKey)}</span>
                      {item.badge ? (
                        <span className="grid h-5 min-w-5 place-items-center rounded-full bg-danger px-1.5 text-[10.5px] font-bold text-white">
                          {item.badge}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>

          <div className="mx-3 mb-4 overflow-hidden rounded-2xl border border-cream/10 bg-[linear-gradient(160deg,rgba(255,255,255,0.13),rgba(255,255,255,0.02))] p-3">
            <div className="overflow-hidden rounded-xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt="" className="h-[92px] w-full object-cover" src="/properties/bole/exterior.webp" />
            </div>
            <p className="mt-2.5 font-display text-[14.5px] font-extrabold leading-snug text-cream">
              {t("psDreamTitle")}
            </p>
            <Link
              className="mt-2.5 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl bg-gold text-[12.5px] font-bold text-deep transition hover:bg-[#e2b053]"
              href="/search"
              onClick={() => setDrawerOpen(false)}
            >
              {t("psExploreMore")} <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
            </Link>
          </div>
        </aside>

        {drawerOpen && (
          <button
            aria-label={t("psCloseOverlay")}
            className="fixed inset-0 z-[65] bg-black/45 lg:hidden"
            onClick={() => setDrawerOpen(false)}
            type="button"
          />
        )}

        <div className="flex min-h-screen min-w-0 flex-col">
          <header className="sticky top-0 z-40 border-b border-line bg-card/95 backdrop-blur-xl">
            <div className="flex h-[68px] items-center gap-3 px-4 sm:px-5 lg:px-7">
              <button
                aria-controls="property-sidebar"
                aria-expanded={drawerOpen}
                aria-label={t("psOpenNav")}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line text-foreground lg:hidden"
                onClick={() => setDrawerOpen(true)}
                type="button"
              >
                <Menu className="h-5 w-5" />
              </button>
              <Logo className="shrink-0 [&>span>span:first-child]:text-[19px] lg:hidden" tagline={false} />

              <form
                action="/search"
                className="hidden h-12 min-w-0 flex-1 items-center gap-2.5 rounded-full border border-line bg-surface px-4 sm:flex sm:max-w-[540px]"
                role="search"
              >
                <Search aria-hidden="true" className="h-[18px] w-[18px] shrink-0 text-muted" />
                <label className="sr-only" htmlFor="property-search">
                  {t("psSearchLong")}
                </label>
                <input
                  className="w-full bg-transparent text-[13.5px] text-foreground outline-none placeholder:text-muted/80"
                  id="property-search"
                  name="q"
                  placeholder={t("psSearchLongPlaceholder")}
                />
              </form>

              <div className="relative ml-auto flex items-center gap-1 sm:gap-2.5" ref={menuRootRef}>
                <div className="relative hidden md:block">
                  <button
                    aria-expanded={openMenu === "city"}
                    aria-haspopup="menu"
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl px-2.5 text-[13px] font-semibold text-foreground transition hover:bg-surface"
                    onClick={() => setOpenMenu(openMenu === "city" ? null : "city")}
                    type="button"
                  >
                    <MapPin aria-hidden="true" className="h-[18px] w-[18px] text-primary" /> Addis Ababa
                    <ChevronDown
                      aria-hidden="true"
                      className={cn("h-3.5 w-3.5 text-muted transition", openMenu === "city" && "rotate-180")}
                    />
                  </button>
                  {openMenu === "city" && (
                    <div className="absolute right-0 top-[46px] z-50 w-48 rounded-2xl border border-line bg-card p-1.5 shadow-lift" role="menu">
                      <p className="px-2.5 py-1.5 text-[10.5px] font-bold uppercase tracking-wider text-muted">
                        {t("psBrowseCity")}
                      </p>
                      {cities.map((city) => (
                        <Link
                          className={cn(
                            "flex items-center justify-between rounded-xl px-2.5 py-2 text-[12.5px] font-semibold hover:bg-surface",
                            city === "Addis Ababa" ? "text-primary" : "text-foreground/85"
                          )}
                          href={`/search?q=${encodeURIComponent(city)}`}
                          key={city}
                          onClick={() => setOpenMenu(null)}
                          role="menuitem"
                        >
                          {city}
                          {city === "Addis Ababa" && <Check aria-hidden="true" className="h-3.5 w-3.5" />}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                <Link
                  aria-label={t("psSavedProps")}
                  className="hidden h-10 w-10 place-items-center rounded-full text-foreground transition hover:bg-surface sm:grid"
                  href="/saved"
                >
                  <Heart className="h-[20px] w-[20px]" />
                </Link>

                <div className="relative">
                  <button
                    aria-expanded={openMenu === "notifications"}
                    aria-haspopup="menu"
                    aria-label={t("psNotifUnread", { count: unread })}
                    className="relative grid h-10 w-10 place-items-center rounded-full text-foreground transition hover:bg-surface"
                    onClick={() => setOpenMenu(openMenu === "notifications" ? null : "notifications")}
                    type="button"
                  >
                    <Bell className="h-[20px] w-[20px]" />
                    {unread > 0 && (
                      <span className="absolute right-0.5 top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-danger px-1 text-[10px] font-bold text-white ring-2 ring-card">
                        {unread}
                      </span>
                    )}
                  </button>
                  {openMenu === "notifications" && (
                    <div className="absolute right-0 top-[46px] z-50 w-[300px] rounded-2xl border border-line bg-card p-1.5 shadow-lift sm:w-[330px]">
                      <p className="flex items-center justify-between px-2.5 py-1.5 text-[10.5px] font-bold uppercase tracking-wider text-muted">
                        {t("psNotifications")} <span className="text-golddeep">{t("psUnread", { count: unread })}</span>
                      </p>
                      {notifications.length === 0 ? (
                        <p className="px-2.5 py-3 text-[12.5px] text-muted">
                          {user ? t("psNoNotifications") : t("psSignInNotifications")}
                        </p>
                      ) : (
                        <ul>
                          {notifications.map((item) => (
                            <li key={item.id}>
                              <Link
                                className="flex gap-2.5 rounded-xl px-2.5 py-2.5 hover:bg-surface"
                                href="/customer/notifications"
                                onClick={() => setOpenMenu(null)}
                              >
                                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${toneDot[item.kind] ?? "bg-info"}`} aria-hidden="true" />
                                <span className="min-w-0">
                                  <span className="flex items-center gap-1.5">
                                    <span className="text-[12.5px] font-bold text-foreground">{item.title}</span>
                                    {!item.read && <span className="sr-only">{t("psUnreadSr")}</span>}
                                  </span>
                                  <span className="mt-0.5 block text-[11.5px] leading-4 text-muted">{item.message}</span>
                                  <span className="mt-1 block text-[10.5px] font-medium text-muted/80">
                                    {new Date(item.createdAt).toLocaleDateString()}
                                  </span>
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                      <Link
                        className="mt-1 flex h-9 items-center justify-center rounded-xl text-[12px] font-bold text-primary hover:bg-brandsoft"
                        href="/customer/notifications"
                        onClick={() => setOpenMenu(null)}
                      >
                        {t("psViewAllNotif")}
                      </Link>
                    </div>
                  )}
                </div>

                <button
                  aria-label={t("psSwitchLanguage", { language: language === "en" ? t("amharic") : t("english") })}
                  className="inline-flex h-10 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-line px-2.5 text-[12px] font-semibold text-foreground transition hover:border-primary/40"
                  onClick={() => setLanguage(language === "en" ? "am" : "en")}
                  type="button"
                >
                  {language === "en" ? "EN" : "አማ"}
                  <ChevronDown aria-hidden="true" className="h-3.5 w-3.5 text-muted" />
                </button>
                <ThemeToggle className="hidden h-10 w-10 rounded-full border-0 sm:grid" />

                <div className="relative">
                  <button
                    aria-expanded={openMenu === "account"}
                    aria-haspopup="menu"
                    aria-label={t("psAccountMenu")}
                    className="inline-flex h-10 items-center gap-1 rounded-full pl-0.5 pr-1 text-foreground transition hover:bg-surface"
                    onClick={() => setOpenMenu(openMenu === "account" ? null : "account")}
                    type="button"
                  >
                    {user ? (
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-primary text-[12px] font-bold text-cream">
                        {user.name.slice(0, 1).toUpperCase()}
                      </span>
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        alt=""
                        className="h-9 w-9 rounded-full object-cover"
                        src="/images/avatar-customer.png"
                      />
                    )}
                    <ChevronDown aria-hidden="true" className="h-3.5 w-3.5 text-muted" />
                  </button>
                  {openMenu === "account" && (
                    <div className="absolute right-0 top-[46px] z-50 w-56 rounded-2xl border border-line bg-card p-1.5 shadow-lift" role="menu">
                      <div className="px-2.5 pb-2 pt-1.5">
                        <p className="truncate text-[13px] font-bold text-foreground">{user ? user.name : t("psGuest")}</p>
                        <p className="truncate text-[11.5px] text-muted">
                          {user ? user.email : t("psSignInHint")}
                        </p>
                      </div>
                      {[
                        { href: "/customer", labelKey: "psCustomerDashboard" },
                        { href: "/saved", labelKey: "psFavorites" },
                        { href: "/messages", labelKey: "psMessages" },
                        { href: "/contracts", labelKey: "psContracts" },
                      ].map((entry) => (
                        <Link
                          className="flex h-9 items-center rounded-xl px-2.5 text-[12.5px] font-semibold text-foreground/85 hover:bg-surface"
                          href={entry.href}
                          key={entry.href}
                          onClick={() => setOpenMenu(null)}
                          role="menuitem"
                        >
                          {t(entry.labelKey)}
                        </Link>
                      ))}
                      <div className="my-1 border-t border-line" />
                      {user ? (
                        <button
                          className="flex h-9 w-full items-center gap-2 rounded-xl px-2.5 text-[12.5px] font-semibold text-danger transition hover:bg-dangersoft"
                          onClick={() => {
                            setOpenMenu(null)
                            logout()
                          }}
                          role="menuitem"
                          type="button"
                        >
                          <LogOut aria-hidden="true" className="h-4 w-4" /> {t("psSignOut")}
                        </button>
                      ) : (
                        <div className="grid grid-cols-2 gap-1.5 p-1">
                          <Link
                            className="inline-flex h-9 items-center justify-center rounded-xl border border-line text-[12px] font-bold text-foreground"
                            href="/login"
                            onClick={() => setOpenMenu(null)}
                          >
                            {t("psSignIn")}
                          </Link>
                          <Link
                            className="inline-flex h-9 items-center justify-center rounded-xl bg-primary text-[12px] font-bold text-cream"
                            href="/register"
                            onClick={() => setOpenMenu(null)}
                          >
                            {t("psRegister")}
                          </Link>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </header>

          <main className="min-w-0 flex-1">{children}</main>
        </div>
      </div>
    </PortalThemeProvider>
  )
}
