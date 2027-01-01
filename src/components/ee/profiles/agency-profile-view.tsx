"use client"

import Link from "next/link"
import { ArrowLeft, ArrowRight, BadgeCheck, Mail, MapPin, Phone } from "lucide-react"
import { Avatar, Card, Pill } from "@/components/ee/ui"
import { useTranslation } from "@/i18n-context"
import { etb, type Listing } from "@/lib/ee-data"
import type { PublicAgency } from "@/lib/directory-store"

export function AgencyProfileView({ agency, listings }: { agency: PublicAgency; listings: Listing[] }) {
  const { t } = useTranslation()
  return (
    <main className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8">
      <Link className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-muted hover:text-primary" href="/agencies">
        <ArrowLeft className="h-4 w-4" /> {t("pfAllAgencies")}
      </Link>

      <section className="mt-4 rounded-3xl border border-line bg-card p-6 shadow-card">
        <div className="flex flex-wrap items-center gap-2">
          <Pill tone={agency.verified ? "green" : "gold"}>
            {agency.verified ? t("pfVerifiedAgency") : t("pfVerificationPending")}
          </Pill>
          <Pill tone="grey">{t("pfAgentsCount", { count: agency.agents.length })}</Pill>
          <Pill tone="grey">{agency.listings.length} {t("agenciesListingCount")}</Pill>
        </div>
        <h1 className="mt-3 font-display text-[28px] font-extrabold leading-tight sm:text-[34px]">{agency.name}</h1>
        {agency.areas.length > 0 && (
          <p className="mt-3 flex items-center gap-1.5 text-[12.5px] text-muted">
            <MapPin className="h-3.5 w-3.5" /> {agency.areas.join(" · ")}
          </p>
        )}
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <section>
            <h2 className="font-display text-[20px] font-extrabold">{t("pfTeam")}</h2>
            {agency.agents.length === 0 ? (
              <p className="mt-3 rounded-2xl border border-dashed border-line bg-card p-6 text-center text-[13px] text-muted">
                {t("agentsEmptyTitle")}
              </p>
            ) : (
              <ul className="mt-3 grid gap-4 sm:grid-cols-3">
                {agency.agents.map((member) => (
                  <li key={member.id}>
                    <Card className="h-full p-4">
                      <Avatar alt={member.name} size={48} src={member.avatar} ring={false} />
                      <p className="mt-3 text-[13.5px] font-bold">{member.name}</p>
                      <p className="text-[11.5px] text-muted">
                        {member.listingCount === 1 ? t("agentsActiveListingOne") : t("agentsActiveListingsOther", { count: member.listingCount })}
                      </p>
                      <Link className="mt-3 inline-flex items-center gap-1 text-[12px] font-semibold text-primary" href={`/agents/${member.id}`}>
                        {t("pfViewProfile")} <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </Card>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <div className="flex items-end justify-between gap-3">
              <h2 className="font-display text-[20px] font-extrabold">{t("pfFeaturedListings")}</h2>
              <Link className="text-[12.5px] font-semibold text-primary" href="/search">{t("pfBrowseAll")}</Link>
            </div>
            {listings.length === 0 ? (
              <p className="mt-3 rounded-2xl border border-dashed border-line bg-card p-6 text-center text-[13px] text-muted">
                {t("featuredEmpty")}
              </p>
            ) : (
              <ul className="mt-3 grid gap-4 sm:grid-cols-3">
                {listings.slice(0, 6).map((listing) => (
                  <li key={listing.slug}>
                    <Link className="group block overflow-hidden rounded-2xl border border-line bg-card shadow-card transition hover:-translate-y-0.5 hover:shadow-lift" href={`/properties/${listing.slug}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img alt={listing.title} className="h-36 w-full object-cover" src={listing.image} />
                      <div className="p-4">
                        <p className="truncate text-[13px] font-bold">{listing.title}</p>
                        <p className="truncate text-[11.5px] text-muted">{listing.location}</p>
                        <p className="mt-1 font-display text-[15px] font-extrabold text-primary">
                          {etb(listing.price)}
                          {listing.purpose === "rent" && <span className="text-[10.5px] font-medium text-muted"> {t("pfPerMonthShort")}</span>}
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="space-y-5">
          <Card className="p-5">
            <h2 className="font-display text-[16px] font-bold">{t("pfContactAgency")}</h2>
            <ul className="mt-3 space-y-2 text-[12.5px]">
              {agency.phone && (
                <li><a className="inline-flex items-center gap-2 font-semibold text-primary hover:underline" href={`tel:${agency.phone.replace(/\s/g, "")}`}><Phone className="h-4 w-4" /> {agency.phone}</a></li>
              )}
              {agency.email && (
                <li><a className="inline-flex items-center gap-2 font-semibold text-primary hover:underline" href={`mailto:${agency.email}`}><Mail className="h-4 w-4" /> {agency.email}</a></li>
              )}
              <li className="flex items-center gap-2 text-muted"><BadgeCheck className="h-4 w-4" /> {t("pfVerifiedBefore")}</li>
            </ul>
            <div className="mt-4 grid gap-2">
              <Link className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary text-[13px] font-bold text-cream transition hover:bg-deep" href="/search">
                {t("pfSeeListings")} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link className="inline-flex h-11 items-center justify-center rounded-xl border border-line text-[13px] font-semibold transition hover:border-primary/40" href="/messages">
                {t("pfMessageAgency")}
              </Link>
            </div>
          </Card>
        </aside>
      </div>
    </main>
  )
}
