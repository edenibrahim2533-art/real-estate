"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { ArrowRight, BadgeCheck, Building2, Mail, MapPin, Phone, Search, Star } from "lucide-react"
import { Avatar, Card, IconBox, Metric, Pill } from "@/components/ee/ui"
import { featuredAgents, listings } from "@/lib/ee-data"

const agencyByAgent: Record<string, string> = {
  "Selam A.": "Abyssinia Realty",
  "Tsegay M.": "Addis Prime Realty",
  "Meron K.": "Sheba Homes",
  EthioBuild: "EthioBuild Developments",
}

const slugByAgent: Record<string, string> = {
  "Mekdes Tesfaye": "mekdes-tesfaye",
  "Tsegay M.": "tsegay-mekonnen",
  "Meron K.": "meron-kebede",
  "Selam A.": "selam-alemayehu",
  EthioBuild: "ethiobuild-developments",
}

const phoneByAgent: Record<string, string> = {
  "Selam A.": "+251 911 234 567",
  "Tsegay M.": "+251 912 345 678",
  "Meron K.": "+251 913 456 789",
  EthioBuild: "+251 914 567 890",
}

interface AgentSummary {
  name: string
  agency: string
  phone: string
  email: string
  avatar: string
  listingCount: number
  neighborhoods: string[]
}

function buildDirectory(): AgentSummary[] {
  const map = new Map<string, AgentSummary>()
  for (const listing of listings) {
    const name = listing.agent.name
    const current = map.get(name)
    if (current) {
      current.listingCount += 1
      if (!current.neighborhoods.includes(listing.neighborhood)) current.neighborhoods.push(listing.neighborhood)
    } else {
      map.set(name, {
        name,
        agency: agencyByAgent[name] ?? "Independent Agent",
        phone: phoneByAgent[name] ?? "+251 911 000 000",
        email: `${name.split(" ")[0].toLowerCase()}@ethioestate.com`,
        avatar: listing.agent.avatar,
        listingCount: 1,
        neighborhoods: [listing.neighborhood],
      })
    }
  }
  return [...map.values()].sort((a, b) => b.listingCount - a.listingCount)
}

const agents = buildDirectory()

export function AgentsDirectory() {
  const [query, setQuery] = useState("")

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return agents
    return agents.filter((agent) =>
      `${agent.name} ${agent.agency} ${agent.neighborhoods.join(" ")}`.toLowerCase().includes(term)
    )
  }, [query])

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-golddeep">Local expertise</p>
          <h1 className="mt-1.5 font-display text-[30px] font-extrabold leading-tight sm:text-[34px]">
            Meet the people behind the listings
          </h1>
          <p className="mt-1.5 text-[13px] leading-6 text-muted">
            Licensed, KYC-verified agents attached to homes currently listed across Ethiopia. Ratings come from completed
            viewings and closed transactions.
          </p>
        </div>
        <form
          className="flex h-11 w-full items-center gap-2 rounded-xl border border-line bg-white px-3.5 sm:w-72"
          onSubmit={(event) => event.preventDefault()}
          role="search"
        >
          <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-muted" />
          <label className="sr-only" htmlFor="agents-search">Search agents by name, agency or area</label>
          <input
            className="w-full bg-transparent text-[13px] outline-none placeholder:text-muted/70"
            id="agents-search"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name, agency or area…"
            value={query}
          />
        </form>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={<BadgeCheck className="h-5 w-5" />} label="Listed agents" tone="green" value={agents.length} />
        <Metric icon={<Building2 className="h-5 w-5" />} label="Agencies represented" tone="gold" value={new Set(agents.map((agent) => agent.agency)).size} />
        <Metric
          icon={<MapPin className="h-5 w-5" />}
          label="Neighbourhoods covered"
          tone="green"
          value={new Set(agents.flatMap((agent) => agent.neighborhoods)).size}
        />
        <Metric
          icon={<Star className="h-5 w-5" />}
          label="Active listings"
          tone="gold"
          value={listings.length}
        />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section aria-label="Agent directory">
          {filtered.length === 0 ? (
            <Card className="border-dashed px-6 py-12 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-brandsoft text-primary">
                <Search className="h-5 w-5" />
              </span>
              <h2 className="mt-3 font-display text-[18px] font-extrabold">No agents match your search</h2>
              <p className="mx-auto mt-1.5 max-w-md text-[12.5px] leading-6 text-muted">
                Try a different name, agency or neighbourhood.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button
                  className="inline-flex h-10 items-center rounded-xl border border-line px-4 text-[12.5px] font-semibold"
                  onClick={() => setQuery("")}
                  type="button"
                >
                  Clear search
                </button>
                <Link className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream" href="/search">
                  Explore homes <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </Card>
          ) : (
            <ul className="grid gap-5 sm:grid-cols-2">
              {filtered.map((agent) => (
                <li key={agent.name}>
                  <article className="flex h-full flex-col rounded-2xl border border-line bg-white p-5 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift">
                    <div className="flex items-start gap-3.5">
                      <Avatar alt={agent.name} size={56} src={agent.avatar} ring={false} />
                      <div className="min-w-0 flex-1">
                        <h2 className="flex items-center gap-1.5 font-display text-[16px] font-extrabold text-foreground">
                          <span className="truncate">{agent.name}</span>
                          <BadgeCheck aria-label="Verified agent" className="h-4 w-4 shrink-0 text-ok" />
                        </h2>
                        <p className="mt-0.5 flex items-center gap-1.5 truncate text-[12px] text-muted">
                          <Building2 className="h-3.5 w-3.5 shrink-0" /> {agent.agency}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          <Pill tone="green">KYC Verified</Pill>
                          <Pill tone="gold">{agent.listingCount} active {agent.listingCount === 1 ? "listing" : "listings"}</Pill>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex items-start gap-2 rounded-xl bg-surface/70 px-3 py-2.5 text-[12px] text-foreground/80">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted" />
                      <span className="min-w-0">{agent.neighborhoods.join(" · ")}</span>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <a
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-line px-3 text-[12px] font-semibold text-foreground transition hover:border-primary/40 hover:text-primary"
                        href={`mailto:${agent.email}`}
                      >
                        <Mail className="h-3.5 w-3.5" /> Email
                      </a>
                      <a
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-line px-3 text-[12px] font-semibold text-foreground transition hover:border-primary/40 hover:text-primary"
                        href={`tel:${agent.phone.replace(/\s/g, "")}`}
                      >
                        <Phone className="h-3.5 w-3.5" /> Call
                      </a>
                    </div>
                    <Link
                      className="mt-2 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-primary px-3 text-[12.5px] font-bold text-cream transition hover:bg-deep"
                      href={slugByAgent[agent.name] ? `/agents/${slugByAgent[agent.name]}` : `/search?location=${encodeURIComponent(agent.neighborhoods[0] ?? "")}`}
                    >
                      View agent profile <ArrowRight className="h-4 w-4" />
                    </Link>
                  </article>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside className="space-y-5">
          <Card className="p-4">
            <h2 className="font-display text-[15px] font-bold">Top rated this month</h2>
            <p className="mt-1 text-[11.5px] text-muted">Based on verified client reviews.</p>
            <ul className="mt-3 space-y-3">
              {featuredAgents.map((agent) => (
                <li className="flex items-center gap-3" key={agent.name}>
                  <Avatar alt={agent.name} size={40} src={agent.avatar} ring={false} />
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1 truncate text-[12.5px] font-bold">
                      {agent.name} <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-ok" />
                    </p>
                    <p className="truncate text-[11px] text-muted">{agent.title}</p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[12px] font-bold text-golddeep">
                    <Star className="h-3.5 w-3.5 fill-gold text-gold" /> {agent.rating}
                  </span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="bg-gradient-to-br from-deep to-forest p-5 text-cream">
            <IconBox className="h-11 w-11 bg-cream/10 text-gold"><Building2 className="h-5 w-5" /></IconBox>
            <p className="mt-3 font-display text-[16px] font-bold">Are you an agent or agency?</p>
            <p className="mt-1 text-[12px] leading-5 text-cream/70">
              Join EthioEstate to list properties, receive dispatched leads and manage commissions in one workspace.
            </p>
            <div className="mt-4 grid gap-2">
              <Link className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-gold text-[12.5px] font-bold text-deep transition hover:bg-[#e2b053]" href="/register">
                Create agent account <ArrowRight className="h-4 w-4" />
              </Link>
              <Link className="inline-flex h-10 items-center justify-center rounded-xl border border-cream/30 text-[12.5px] font-semibold text-cream transition hover:bg-cream/10" href="/agency">
                Explore agency plans
              </Link>
            </div>
          </Card>

          <Card className="border-gold/40 bg-goldsoft/60 p-4">
            <p className="flex items-center gap-2 font-display text-[14px] font-bold">
              <Star className="h-4 w-4 text-golddeep" /> Working with an agent safely
            </p>
            <ul className="mt-2 space-y-1.5 text-[11.5px] leading-5 text-foreground/80">
              <li>· Check the KYC badge before sharing documents.</li>
              <li>· Keep payments inside Telebirr, CBE Birr, Chapa or SantimPay.</li>
              <li>· Sign agreements through EthioEstate e-contracts.</li>
            </ul>
          </Card>
        </aside>
      </div>
    </div>
  )
}
