"use client"

import { useState } from "react"
import Link from "next/link"
import { Bell, ChevronDown, Heart, Menu, Search, X } from "lucide-react"
import { Logo } from "@/components/ee/logo"
import { useMarketplace } from "@/context/marketplace-context"
import { useTranslation } from "@/i18n-context"
import { useCurrency } from "@/components/ee/currency-preference"

const navLinks = [
  { href: "/search?purpose=sale", labelKey: "navBuy" },
  { href: "/search?purpose=rent", labelKey: "navRent" },
  { href: "/map", labelKey: "navMap" },
  { href: "/projects", labelKey: "navProjects" },
  { href: "/agencies", labelKey: "navAgencies" },
  { href: "/agents", labelKey: "navAgents" },
  { href: "/owner/add-property", labelKey: "navSell" },
  { href: "/dashboard", labelKey: "dashboard" },
]

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const { user } = useMarketplace()
  const { language, setLanguage, t } = useTranslation()
  const { currency, setCurrency } = useCurrency()

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-cream/95 backdrop-blur-xl">
      <div className="mx-auto flex h-[68px] max-w-[1400px] items-center gap-5 px-4 sm:px-6 lg:px-8">
        <Logo />
        <nav aria-label="Marketplace" className="hidden items-center gap-6 lg:flex">
          {navLinks.map((link) => (
            <Link className="text-[13.5px] font-semibold text-foreground/80 transition hover:text-primary" href={link.href} key={link.href}>
              {t(link.labelKey)}
            </Link>
          ))}
        </nav>

        <form action="/search" className="ml-auto hidden h-10 w-full max-w-xs items-center gap-2 rounded-full border border-line bg-white px-4 md:flex">
          <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
          <label className="sr-only" htmlFor="site-search">{t("headerSearchLabel")}</label>
          <input
            className="w-full bg-transparent text-[13px] text-foreground outline-none placeholder:text-muted/80"
            id="site-search"
            name="q"
            placeholder={t("headerSearchPlaceholder")}
          />
        </form>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <button
            aria-label={t("switchLanguageLabel", {
              language: language === "en" ? t("english") : t("amharic"),
            })}
            className="hidden h-9 items-center gap-1 rounded-lg border border-line bg-white px-2.5 text-[12px] font-semibold text-foreground sm:inline-flex"
            onClick={() => setLanguage(language === "en" ? "am" : "en")}
            type="button"
          >
            {language === "en" ? "EN" : "አማ"}
            <ChevronDown className="h-3.5 w-3.5 text-muted" />
          </button>
          <button
            aria-label={`Display currency: ${currency}. Switch to ${currency === "ETB" ? "USD" : "ETB"}`}
            className="hidden h-9 items-center gap-1 rounded-lg border border-line bg-white px-2.5 text-[12px] font-semibold text-foreground transition hover:border-primary/40 sm:inline-flex"
            onClick={() => setCurrency(currency === "ETB" ? "USD" : "ETB")}
            type="button"
          >
            {currency}
            <ChevronDown className="h-3.5 w-3.5 text-muted" />
          </button>
          <Link aria-label={t("savedProperties")} className="hidden h-9 w-9 place-items-center rounded-lg text-foreground hover:bg-white sm:grid" href="/saved">
            <Heart className="h-[18px] w-[18px]" />
          </Link>
          <Link aria-label={t("notifications")} className="relative hidden h-9 w-9 place-items-center rounded-lg text-foreground hover:bg-white sm:grid" href="/customer/notifications">
            <Bell className="h-[18px] w-[18px]" />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-danger ring-2 ring-cream" />
          </Link>
          {user ? (
            <Link className="hidden h-9 items-center gap-2 rounded-lg border border-line bg-white pl-1 pr-3 text-[12.5px] font-semibold sm:inline-flex" href="/dashboard">
              <span className="grid h-7 w-7 place-items-center rounded-md bg-primary text-[11px] font-bold text-cream">
                {user.name.slice(0, 1)}
              </span>
              {t("myAccount")}
            </Link>
          ) : (
            <>
              <Link className="hidden h-9 items-center rounded-lg border border-line bg-white px-3.5 text-[12.5px] font-semibold text-foreground hover:border-primary/40 sm:inline-flex" href="/login">
                {t("signIn")}
              </Link>
              <Link className="inline-flex h-9 items-center rounded-lg bg-primary px-3.5 text-[12.5px] font-semibold text-cream shadow-pill transition hover:bg-deep" href="/register">
                {t("createAccount")}
              </Link>
            </>
          )}
          <button
            aria-expanded={open}
            aria-label={open ? t("closeMenu") : t("openMenu")}
            className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-white text-foreground lg:hidden"
            onClick={() => setOpen((value) => !value)}
            type="button"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-line bg-white px-4 py-4 lg:hidden">
          <form action="/search" className="mb-3 flex h-11 items-center gap-2 rounded-xl border border-line bg-surface px-3">
            <Search className="h-4 w-4 text-muted" aria-hidden="true" />
            <input aria-label={t("headerSearchLabel")} className="w-full bg-transparent text-sm outline-none" name="q" placeholder={t("headerSearchShort")} />
          </form>
          <div className="grid gap-1">
            {navLinks.map((link) => (
              <Link className="rounded-xl px-3 py-2.5 text-sm font-semibold text-foreground hover:bg-surface" href={link.href} key={link.href} onClick={() => setOpen(false)}>
                {t(link.labelKey)}
              </Link>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-line pt-3">
            <Link className="inline-flex h-11 items-center justify-center rounded-xl border border-line text-sm font-semibold" href="/login" onClick={() => setOpen(false)}>
              {t("signIn")}
            </Link>
            <Link className="inline-flex h-11 items-center justify-center rounded-xl bg-primary text-sm font-semibold text-cream" href="/register" onClick={() => setOpen(false)}>
              {t("createAccount")}
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
