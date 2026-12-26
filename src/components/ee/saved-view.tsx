"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { Bell, Heart, Plus, Search, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { ListingCard } from "@/components/ee/listing-card"
import { Card, Panel, Pill } from "@/components/ee/ui"
import { useMarketplace } from "@/context/marketplace-context"
import { listings as staticListings, savedSearches, type Listing } from "@/lib/ee-data"
import { cn } from "@/lib/utils"

const tabs = [
  { key: "all", label: "All" },
  { key: "sale", label: "For Sale" },
  { key: "rent", label: "For Rent" },
] as const

type TabKey = (typeof tabs)[number]["key"]

export function SavedView({ listings = staticListings }: { listings?: Listing[] }) {
  const { favorites, toggleFavorite } = useMarketplace()
  const [tab, setTab] = useState<TabKey>("all")
  const [alerting, setAlerting] = useState<string[]>(() =>
    savedSearches.filter((search) => search.active).map((search) => search.name)
  )

  const toggleSearchAlert = (name: string) => {
    setAlerting((current) => {
      const on = current.includes(name)
      toast(on ? "Alerts paused" : "Alerts on", {
        description: on ? `${name} won't notify you for now.` : `We'll notify you when ${name} matches.`,
      })
      return on ? current.filter((item) => item !== name) : [...current, name]
    })
  }

  const savedListings = useMemo(
    () => listings.filter((listing) => favorites.includes(listing.slug)),
    [favorites]
  )

  const visible = useMemo(
    () => savedListings.filter((listing) => tab === "all" || listing.purpose === tab),
    [savedListings, tab]
  )

  const countFor = (key: TabKey) =>
    key === "all" ? savedListings.length : savedListings.filter((listing) => listing.purpose === key).length

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-golddeep">Your shortlist</p>
          <h1 className="mt-1.5 font-display text-[30px] font-extrabold leading-tight sm:text-[34px]">My Favorites</h1>
          <p className="mt-1.5 max-w-2xl text-[13px] text-muted">
            Keep the places you love together while you decide. Your saved homes stay on this device while you compare.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-white px-3.5 text-[12.5px] font-semibold text-foreground">
            <Heart className="h-3.5 w-3.5 fill-danger text-danger" /> {savedListings.length} saved
          </span>
          <Link
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream shadow-pill transition hover:bg-deep"
            href="/search"
          >
            <Search className="h-4 w-4" /> Explore homes
          </Link>
        </div>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          <nav aria-label="Favorite filters" className="no-scrollbar flex gap-1.5 overflow-x-auto rounded-2xl border border-line bg-white p-2 shadow-card">
            {tabs.map((item) => {
              const active = tab === item.key
              return (
                <button
                  aria-pressed={active}
                  className={cn(
                    "inline-flex h-10 shrink-0 items-center gap-2 rounded-xl px-4 text-[12.5px] font-semibold transition",
                    active ? "bg-primary text-cream shadow-pill" : "text-foreground/75 hover:bg-surface"
                  )}
                  key={item.key}
                  onClick={() => setTab(item.key)}
                  type="button"
                >
                  {item.label}
                  <span
                    className={cn(
                      "rounded-full px-1.5 text-[10.5px] font-bold leading-4",
                      active ? "bg-cream/20 text-cream" : "bg-surface text-muted"
                    )}
                  >
                    {countFor(item.key)}
                  </span>
                </button>
              )
            })}
          </nav>

          {visible.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 2xl:grid-cols-3">
              {visible.map((listing) => (
                <div key={listing.slug}>
                  <ListingCard listing={listing} />
                  <button
                    className="mt-2 inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-muted transition hover:text-danger"
                    onClick={() => toggleFavorite(listing.slug)}
                    type="button"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove from favorites
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-14 text-center">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brandsoft text-primary">
                <Heart className="h-6 w-6" />
              </span>
              <h2 className="mt-4 font-display text-[20px] font-extrabold">
                {savedListings.length === 0 ? "Your shortlist starts here" : "Nothing in this filter yet"}
              </h2>
              <p className="mx-auto mt-1.5 max-w-md text-[13px] leading-6 text-muted">
                {savedListings.length === 0
                  ? "Tap the heart on any listing to save it. Saved homes stay on this device so you can compare them later."
                  : "Switch back to All, or browse the marketplace to add more homes to this list."}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {savedListings.length > 0 && (
                  <button
                    className="inline-flex h-10 items-center rounded-xl border border-line px-4 text-[12.5px] font-semibold"
                    onClick={() => setTab("all")}
                    type="button"
                  >
                    Show all favorites
                  </button>
                )}
                <Link
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream"
                  href="/search"
                >
                  <Search className="h-4 w-4" /> Browse properties
                </Link>
              </div>
            </div>
          )}
        </div>

        <aside className="space-y-5">
          <Panel
            action={
              <Link className="inline-flex items-center gap-1 text-[12px] font-semibold text-primary" href="/search">
                <Plus className="h-3.5 w-3.5" /> New
              </Link>
            }
            icon={<Bell className="h-4 w-4 text-primary" />}
            title="Saved Searches"
          >
            <ul className="space-y-3">
              {savedSearches.map((search) => {
                const on = alerting.includes(search.name)
                return (
                  <li className="flex items-start gap-3 rounded-xl border border-line bg-surface/50 p-3" key={search.name}>
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brandsoft text-primary">
                      <Search className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[12.5px] font-bold text-foreground">{search.name}</p>
                      <p className="text-[11px] text-muted">{search.meta}</p>
                      <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-ok">↗ {search.updates}</p>
                    </div>
                    <button
                      aria-checked={on}
                      aria-label={`Alerts for ${search.name}`}
                      className={cn(
                        "mt-1 flex h-4 w-8 shrink-0 items-center rounded-full px-0.5 transition-colors",
                        on ? "bg-ok" : "bg-line"
                      )}
                      onClick={() => toggleSearchAlert(search.name)}
                      role="switch"
                      type="button"
                    >
                      <span className={cn("h-3 w-3 rounded-full bg-white transition-transform", on && "translate-x-4")} />
                    </button>
                  </li>
                )
              })}
            </ul>
            <p className="mt-3 rounded-xl bg-goldsoft/70 px-3 py-2.5 text-[11.5px] leading-5 text-golddeep">
              Get notified the moment a listing matches a saved search. Toggle a search off to pause alerts.
            </p>
          </Panel>

          <Card className="bg-gradient-to-br from-deep to-forest p-5 text-cream">
            <p className="flex items-center gap-2 font-display text-[15px] font-bold">
              <Plus className="h-4 w-4 text-gold" /> Compare favorites
            </p>
            <p className="mt-1.5 text-[12px] leading-5 text-cream/70">
              Shortlist up to four homes and compare price per m², beds and Carta status side by side.
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <Pill className="bg-cream/10 text-cream" tone="dark">Price / m²</Pill>
              <Pill className="bg-cream/10 text-cream" tone="dark">Rental yield</Pill>
              <Pill className="bg-cream/10 text-cream" tone="dark">Verification</Pill>
            </div>
            <Link
              className="mt-4 inline-flex h-10 w-full items-center justify-center rounded-xl bg-gold text-[12.5px] font-bold text-deep transition hover:bg-[#e2b053]"
              href="/customer/favorites"
            >
              Open in dashboard
            </Link>
          </Card>
        </aside>
      </div>
    </div>
  )
}
