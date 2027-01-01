"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Bell, ChevronDown, Menu, Search, X } from "lucide-react"
import { Logo } from "@/components/ee/logo"
import { useMarketplace } from "@/context/marketplace-context"
import { useTranslation } from "@/i18n-context"
import { useCurrency } from "@/components/ee/currency-preference"
import { cn } from "@/lib/utils"

const navLinks = [
  { href: "/", labelKey: "navHome", section: "/" },
  { href: "/search?purpose=sale", labelKey: "navBuy", section: "/search" },
  { href: "/search?purpose=rent", labelKey: "navRent", section: "/search" },
  { href: "/projects", labelKey: "navOffPlan", section: "/projects" },
  { href: "/projects", labelKey: "navProjects", section: "/projects" },
  { href: "/agents", labelKey: "navAgents", section: "/agents" },
  { href: "/agencies", labelKey: "navAgencies", section: "/agencies" },
  { href: "/developers", labelKey: "navDevelopers", section: "/developers" },
]

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const { user } = useMarketplace()
  const { language, setLanguage, t } = useTranslation()
  const { currency, setCurrency } = useCurrency()
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-card/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Logo tagline={false} />

        <nav aria-label="Marketplace" className="ml-4 hidden items-center gap-0.5 lg:flex">
          {navLinks.map((link) => {
            const active =
              link.section === "/"
                ? pathname === "/"
                : link.section !== "/search" && !pathname?.startsWith("/search") && pathname?.startsWith(link.section)
            return (
              <Link
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-lg px-3 text-[13px] font-medium transition-colors",
                  active ? "bg-brandsoft text-primary" : "text-foreground/75 hover:bg-surface hover:text-foreground"
                )}
                href={link.href}
                key={link.labelKey}
              >
                {t(link.labelKey)}
              </Link>
            )
          })}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          <Link
            aria-label={t("headerSearchLabel")}
            className="grid h-9 w-9 place-items-center rounded-full text-foreground transition hover:bg-surface hover:text-primary"
            href="/search"
          >
            <Search className="h-[18px] w-[18px]" />
          </Link>
          <button
            aria-label={t("switchLanguageLabel", {
              language: language === "en" ? t("english") : t("amharic"),
            })}
            className="inline-flex h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-line bg-card px-2.5 text-[12px] font-semibold text-foreground transition hover:border-primary/40"
            onClick={() => setLanguage(language === "en" ? "am" : "en")}
            type="button"
          >
            {language === "en" ? "EN" : "አማ"}
            <ChevronDown className="h-3.5 w-3.5 text-muted" />
          </button>
          <button
            aria-label={`Display currency: ${currency}. Switch to ${currency === "ETB" ? "USD" : "ETB"}`}
            className="hidden h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-line bg-card px-2.5 text-[12px] font-semibold text-foreground transition hover:border-primary/40 sm:inline-flex"
            onClick={() => setCurrency(currency === "ETB" ? "USD" : "ETB")}
            type="button"
          >
            {currency}
            <ChevronDown className="h-3.5 w-3.5 text-muted" />
          </button>
          <Link
            aria-label={t("notifications")}
            className="relative hidden h-9 w-9 place-items-center rounded-full text-foreground transition hover:bg-surface hover:text-primary sm:grid"
            href="/customer/notifications"
          >
            <Bell className="h-[18px] w-[18px]" />
          </Link>
          {user ? (
            <Link className="ee-btn ee-btn-primary hidden h-9 px-4 text-[12.5px] sm:inline-flex" href="/dashboard">
              {t("myAccount")}
            </Link>
          ) : (
            <>
              <Link
                className="ee-btn ee-btn-ghost hidden h-9 px-3.5 text-[12.5px] sm:inline-flex"
                href="/login"
              >
                {t("signIn")}
              </Link>
              <Link
                className="ee-btn ee-btn-primary hidden h-9 px-4 text-[12.5px] sm:inline-flex"
                href="/register"
              >
                {t("register")}
              </Link>
            </>
          )}
          <button
            aria-controls="mobile-menu"
            aria-expanded={open}
            aria-label={open ? t("closeMenu") : t("openMenu")}
            className="grid h-10 w-10 place-items-center rounded-full border border-line bg-card text-foreground transition hover:border-primary/40 lg:hidden"
            onClick={() => setOpen((value) => !value)}
            type="button"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-line bg-card p-4 shadow-card lg:hidden" id="mobile-menu">
          <form action="/search" className="mb-3 flex h-11 items-center gap-2.5 rounded-xl border border-line bg-surface px-3.5">
            <Search className="h-4 w-4 text-muted" aria-hidden="true" />
            <input
              aria-label={t("headerSearchLabel")}
              className="w-full bg-transparent text-sm outline-none placeholder:text-muted/80"
              name="q"
              placeholder={t("headerSearchShort")}
            />
          </form>
          <nav aria-label="Mobile marketplace" className="grid gap-1 sm:grid-cols-2">
            {navLinks.map((link) => (
              <Link
                className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-foreground transition hover:bg-surface"
                href={link.href}
                key={link.labelKey}
                onClick={() => setOpen(false)}
              >
                {t(link.labelKey)}
              </Link>
            ))}
            <Link
              className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-foreground transition hover:bg-surface"
              href="/dashboard"
              onClick={() => setOpen(false)}
            >
              {t("dashboard")}
            </Link>
          </nav>
          <div className="mt-3 flex items-center gap-2 border-t border-line pt-3">
            <button
              aria-label={t("switchLanguageLabel", {
                language: language === "en" ? t("english") : t("amharic"),
              })}
              className="inline-flex h-10 flex-1 items-center justify-center gap-1 rounded-full border border-line bg-card px-3 text-xs font-semibold text-foreground"
              onClick={() => setLanguage(language === "en" ? "am" : "en")}
              type="button"
            >
              {language === "en" ? "EN" : "አማ"}
              <ChevronDown className="h-3.5 w-3.5 text-muted" />
            </button>
            <button
              aria-label={`Display currency: ${currency}. Switch to ${currency === "ETB" ? "USD" : "ETB"}`}
              className="inline-flex h-10 flex-1 items-center justify-center gap-1 rounded-full border border-line bg-card px-3 text-xs font-semibold text-foreground"
              onClick={() => setCurrency(currency === "ETB" ? "USD" : "ETB")}
              type="button"
            >
              {currency}
              <ChevronDown className="h-3.5 w-3.5 text-muted" />
            </button>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Link className="ee-btn ee-btn-ghost h-11 text-sm" href="/login" onClick={() => setOpen(false)}>
              {t("signIn")}
            </Link>
            <Link className="ee-btn ee-btn-primary h-11 text-sm" href="/register" onClick={() => setOpen(false)}>
              {t("createAccount")}
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
