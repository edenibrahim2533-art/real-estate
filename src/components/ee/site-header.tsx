"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Bell, ChevronDown, Heart, Menu, Search, X } from "lucide-react"
import { Logo } from "@/components/ee/logo"
import { useMarketplace } from "@/context/marketplace-context"
import { useTranslation } from "@/i18n-context"
import { useCurrency } from "@/components/ee/currency-preference"
import { cn } from "@/lib/utils"

const navLinks = [
  { href: "/search?purpose=sale", labelKey: "navBuy", section: "/search" },
  { href: "/search?purpose=rent", labelKey: "navRent", section: "/search" },
  { href: "/map", labelKey: "navMap", section: "/map" },
  { href: "/projects", labelKey: "navProjects", section: "/projects" },
  { href: "/agents", labelKey: "navAgents", section: "/agents" },
  { href: "/agencies", labelKey: "navAgencies", section: "/agencies", secondary: true },
  { href: "/owner/add-property", labelKey: "navSell", section: "/owner/add-property", secondary: true },
]

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const { user } = useMarketplace()
  const { language, setLanguage, t } = useTranslation()
  const { currency, setCurrency } = useCurrency()
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-card/95 px-3 backdrop-blur sm:px-5">
      <div className="mx-auto flex h-14 max-w-[1400px] items-center gap-3 sm:gap-4">
        <Logo tagline={false} />
        <nav aria-label="Marketplace" className="hidden items-center gap-1 lg:flex">
          {navLinks.map((link) => {
            const active = link.section !== "/search" && pathname?.startsWith(link.section)
            return (
              <Link
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-full px-3 text-[13px] font-semibold transition-colors",
                  link.secondary && "hidden 2xl:inline-flex",
                  active
                    ? "bg-brandsoft text-primary ring-1 ring-inset ring-gold/30"
                    : "text-foreground/75 hover:bg-surface/80 hover:text-foreground"
                )}
                href={link.href}
                key={link.href}
              >
                {t(link.labelKey)}
              </Link>
            )
          })}
        </nav>

        <form
          action="/search"
          className="group ml-auto hidden h-10 w-[230px] shrink-0 items-center gap-2 rounded-full border border-line/80 bg-surface/70 px-3.5 transition-all duration-300 focus-within:w-[270px] focus-within:border-primary/40 focus-within:bg-card focus-within:shadow-soft xl:flex"
        >
          <Search className="h-4 w-4 shrink-0 text-muted transition-colors group-focus-within:text-primary" aria-hidden="true" />
          <label className="sr-only" htmlFor="site-search">{t("headerSearchLabel")}</label>
          <input
            className="w-full bg-transparent text-[13px] text-foreground outline-none placeholder:text-muted/80"
            id="site-search"
            name="q"
            placeholder={t("headerSearchPlaceholder")}
          />
        </form>

        <div className="ml-auto flex shrink-0 items-center gap-1.5 md:ml-0 sm:gap-2">
          <button
            aria-label={t("switchLanguageLabel", {
              language: language === "en" ? t("english") : t("amharic"),
            })}
            className="inline-flex h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-line/80 bg-card/70 px-2.5 text-[12px] font-semibold text-foreground transition hover:border-primary/40"
            onClick={() => setLanguage(language === "en" ? "am" : "en")}
            type="button"
          >
            {language === "en" ? "EN" : "አማ"}
            <ChevronDown className="h-3.5 w-3.5 text-muted" />
          </button>
          <button
            aria-label={`Display currency: ${currency}. Switch to ${currency === "ETB" ? "USD" : "ETB"}`}
            className="hidden h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-line/80 bg-card/70 px-2.5 text-[12px] font-semibold text-foreground transition hover:border-primary/40 sm:inline-flex"
            onClick={() => setCurrency(currency === "ETB" ? "USD" : "ETB")}
            type="button"
          >
            {currency}
            <ChevronDown className="h-3.5 w-3.5 text-muted" />
          </button>
          <Link
            aria-label={t("savedProperties")}
            className="hidden h-9 w-9 place-items-center rounded-full text-foreground transition hover:bg-surface hover:text-primary sm:grid"
            href="/saved"
          >
            <Heart className="h-[18px] w-[18px]" />
          </Link>
          <Link
            aria-label={t("notifications")}
            className="relative hidden h-9 w-9 place-items-center rounded-full text-foreground transition hover:bg-surface hover:text-primary sm:grid"
            href="/customer/notifications"
          >
            <Bell className="h-[18px] w-[18px]" />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-danger ring-2 ring-card" />
          </Link>
          {user ? (
            <Link
              className="hidden h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-line/80 bg-card/70 pl-1 pr-3.5 text-[12.5px] font-semibold transition hover:border-primary/40 sm:inline-flex"
              href="/dashboard"
            >
              <span className="grid h-8 w-8 place-items-center rounded-full ee-bg-brand text-[11px] font-bold text-cream">
                {user.name.slice(0, 1)}
              </span>
              {t("myAccount")}
            </Link>
          ) : (
            <>
              <Link
                className="hidden h-10 shrink-0 items-center whitespace-nowrap rounded-full px-3.5 text-[12.5px] font-semibold text-foreground transition hover:bg-surface sm:inline-flex"
                href="/login"
              >
                {t("signIn")}
              </Link>
              <Link className="ee-btn ee-btn-primary !hidden h-10 px-4 text-[12.5px] sm:!inline-flex" href="/register">
                {t("createAccount")}
              </Link>
            </>
          )}
          <button
            aria-controls="mobile-menu"
            aria-expanded={open}
            aria-label={open ? t("closeMenu") : t("openMenu")}
            className="grid h-10 w-10 place-items-center rounded-full border border-line/80 bg-card/70 text-foreground transition hover:border-primary/40 lg:hidden"
            onClick={() => setOpen((value) => !value)}
            type="button"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div
          className="ee-glass mx-auto mt-2 max-w-[1400px] rounded-3xl p-4 lg:hidden"
          id="mobile-menu"
        >
          <form action="/search" className="mb-3 flex h-12 items-center gap-2.5 rounded-2xl border border-line/80 bg-surface/70 px-3.5">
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
                className="rounded-2xl px-3.5 py-2.5 text-sm font-semibold text-foreground transition hover:bg-surface"
                href={link.href}
                key={link.href}
                onClick={() => setOpen(false)}
              >
                {t(link.labelKey)}
              </Link>
            ))}
            <Link
              className="rounded-2xl px-3.5 py-2.5 text-sm font-semibold text-foreground transition hover:bg-surface"
              href="/dashboard"
              onClick={() => setOpen(false)}
            >
              {t("dashboard")}
            </Link>
          </nav>
          <div className="mt-3 flex items-center gap-2 border-t border-line/70 pt-3">
            <button
              aria-label={t("switchLanguageLabel", {
                language: language === "en" ? t("english") : t("amharic"),
              })}
              className="inline-flex h-10 flex-1 items-center justify-center gap-1 rounded-full border border-line/80 bg-card/70 px-3 text-xs font-semibold text-foreground"
              onClick={() => setLanguage(language === "en" ? "am" : "en")}
              type="button"
            >
              {language === "en" ? "EN" : "አማ"}
              <ChevronDown className="h-3.5 w-3.5 text-muted" />
            </button>
            <button
              aria-label={`Display currency: ${currency}. Switch to ${currency === "ETB" ? "USD" : "ETB"}`}
              className="inline-flex h-10 flex-1 items-center justify-center gap-1 rounded-full border border-line/80 bg-card/70 px-3 text-xs font-semibold text-foreground"
              onClick={() => setCurrency(currency === "ETB" ? "USD" : "ETB")}
              type="button"
            >
              {currency}
              <ChevronDown className="h-3.5 w-3.5 text-muted" />
            </button>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Link
              className="ee-btn ee-btn-ghost h-11 text-sm"
              href="/login"
              onClick={() => setOpen(false)}
            >
              {t("signIn")}
            </Link>
            <Link
              className="ee-btn ee-btn-primary h-11 text-sm"
              href="/register"
              onClick={() => setOpen(false)}
            >
              {t("createAccount")}
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
