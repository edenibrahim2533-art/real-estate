"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowUpRight, Heart, House, Menu, X } from "lucide-react"
import { useTranslation } from "@/i18n-context"
import { useMarketplace } from "@/context/marketplace-context"

const links = [
  { href: "/search", label: "Explore homes" },
  { href: "/#homes", label: "Featured" },
]

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { t } = useTranslation()
  const { user } = useMarketplace()

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/90 backdrop-blur-xl">
      <nav aria-label="Main navigation" className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
        <Link aria-label={`${t("ethioEstate")} home`} className="group inline-flex items-center gap-3" href="/">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary text-white shadow-sm transition group-hover:-rotate-3">
            <House className="h-5 w-5" strokeWidth={2.2} />
          </span>
          <span>
            <span className="block text-base font-bold tracking-tight text-secondary">{t("ethioEstate")}</span>
            <span className="block text-[10px] font-medium uppercase tracking-[0.16em] text-muted">Homes across Ethiopia</span>
          </span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <Link className="text-sm font-medium text-muted transition hover:text-primary" href={link.href} key={link.href}>
              {link.label}
            </Link>
          ))}
          <Link className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition hover:text-primary" href="/saved">
            <Heart className="h-4 w-4" /> Saved
          </Link>
          {user && (
            <Link className="text-sm font-medium text-muted transition hover:text-primary" href="/messages">
              Inquiries
            </Link>
          )}
          <Link className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-primary/90" href="/register">
            List your property <ArrowUpRight className="h-4 w-4" />
          </Link>
          <Link aria-label={user ? "Open dashboard" : "Sign in"} className="text-sm font-semibold text-secondary transition hover:text-primary" href={user ? "/dashboard" : "/login"}>
            {user ? "Dashboard" : "Sign in"}
          </Link>
        </div>

        <button
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          className="grid h-11 w-11 place-items-center rounded-xl border border-border bg-card text-secondary transition hover:border-primary/30 hover:text-primary md:hidden"
          onClick={() => setMenuOpen((open) => !open)}
          type="button"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {menuOpen && (
        <div className="border-t border-border bg-card px-5 py-4 shadow-lg md:hidden">
          <div className="mx-auto grid max-w-7xl gap-1">
            {links.map((link) => (
              <Link className="rounded-xl px-3 py-3 text-sm font-medium text-secondary hover:bg-surface" href={link.href} key={link.href} onClick={() => setMenuOpen(false)}>
                {link.label}
              </Link>
            ))}
            <Link className="rounded-xl px-3 py-3 text-sm font-medium text-secondary hover:bg-surface" href="/saved" onClick={() => setMenuOpen(false)}>Saved homes</Link>
            {user && <Link className="rounded-xl px-3 py-3 text-sm font-medium text-secondary hover:bg-surface" href="/messages" onClick={() => setMenuOpen(false)}>My inquiries</Link>}
            <div className="mt-2 grid grid-cols-2 gap-3 border-t border-border pt-4">
              <Link className="inline-flex min-h-11 items-center justify-center rounded-xl border border-border px-3 text-sm font-semibold text-secondary" href={user ? "/dashboard" : "/login"} onClick={() => setMenuOpen(false)}>{user ? "Dashboard" : "Sign in"}</Link>
              <Link className="inline-flex min-h-11 items-center justify-center gap-1 rounded-xl bg-primary px-3 text-sm font-semibold text-white" href="/register" onClick={() => setMenuOpen(false)}>List a home <ArrowUpRight className="h-4 w-4" /></Link>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
