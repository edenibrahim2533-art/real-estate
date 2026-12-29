"use client"

import Link from "next/link"
import { ArrowLeft, ArrowRight, BadgeCheck, Mail, MapPin, Phone, Star } from "lucide-react"
import { Avatar, Card, Pill } from "@/components/ee/ui"
import { useTranslation } from "@/i18n-context"
import { etb, type Listing } from "@/lib/ee-data"
import type { DirectoryAgency } from "@/lib/directory-data"

export function AgencyProfileView({ agency, sample }: { agency: DirectoryAgency; sample: Listing[] }) {
  const { t } = useTranslation()
  return (
    <main className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8">
      <Link className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-muted hover:text-primary" href="/agencies">
        <ArrowLeft className="h-4 w-4" /> {t("pfAllAgencies")}
      </Link>

      <section className="relative mt-4 overflow-hidden rounded-3xl border border-line shadow-card">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt="" className="h-56 w-full object-cover sm:h-72" src={agency.cover} />
        <div className="absolute inset-0 bg-gradient-to-t from-forest via-forest/70 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-5 text-cream sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <Pill tone={agency.verified ? "green" : "gold"}>{agency.verified ? t("pfVerifiedAgency") : t("pfVerificationPending")}</Pill>
            <Pill tone="gold">{t("pfPartner", { plan: agency.plan })}</Pill>
          </div>
          <h1 className="mt-3 font-display text-[32px] font-extrabold leading-tight sm:text-[42px]">{agency.name}</h1>
          <p className="mt-1 max-w-2xl text-[13.5px] leading-6 text-cream/80">{agency.tagline}</p>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] text-cream/85">
            <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> {agency.areas.join(" · ")}</span>
            <span className="inline-flex items-center gap-1.5"><Star className="h-3.5 w-3.5 fill-gold text-gold" /> {agency.rating} {t("pfReviewsCount", { count: agency.reviews })}</span>
            <span className="inline-flex items-center gap-1.5"><BadgeCheck className="h-3.5 w-3.5" /> {t("pfAgentsCount", { count: agency.agents })}</span>
          </div>
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="font-display text-[20px] font-extrabold">{t("pfAboutName", { name: agency.name })}</h2>
            <p className="mt-2 text-[13.5px] leading-7 text-foreground/80">{agency.about}</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {agency.specialties.map((item) => (
                <li key={item}><Pill tone="green">{item}</Pill></li>
              ))}
            </ul>
          </Card>

          <section>
            <div className="flex items-end justify-between gap-3">
              <h2 className="font-display text-[20px] font-extrabold">{t("pfTeam")}</h2>
              <Link className="text-[12.5px] font-semibold text-primary" href="/agents">{t("pfAllAgentsArrow")}</Link>
            </div>
            <ul className="mt-3 grid gap-4 sm:grid-cols-3">
              {agency.team.map((member) => (
                <li key={member.name}>
                  <Card className="h-full p-4">
                    <Avatar alt={member.name} size={48} src={member.avatar} ring={false} />
                    <p className="mt-3 text-[13.5px] font-bold">{member.name}</p>
                    <p className="text-[11.5px] text-muted">{member.role}</p>
                    {member.agentSlug && (
                      <Link className="mt-3 inline-flex items-center gap-1 text-[12px] font-semibold text-primary" href={`/agents/${member.agentSlug}`}>
                        {t("pfViewProfile")} <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    )}
                  </Card>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <div className="flex items-end justify-between gap-3">
              <h2 className="font-display text-[20px] font-extrabold">{t("pfFeaturedListings")}</h2>
              <Link className="text-[12.5px] font-semibold text-primary" href="/search">{t("pfBrowseAll")}</Link>
            </div>
            <ul className="mt-3 grid gap-4 sm:grid-cols-3">
              {sample.map((listing) => (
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
          </section>
        </div>

        <aside className="space-y-5">
          <Card className="p-5">
            <h2 className="font-display text-[16px] font-bold">{t("pfContactAgency")}</h2>
            <ul className="mt-3 space-y-2 text-[12.5px]">
              <li><a className="inline-flex items-center gap-2 font-semibold text-primary hover:underline" href={`tel:${agency.phone.replace(/\s/g, "")}`}><Phone className="h-4 w-4" /> {agency.phone}</a></li>
              <li><a className="inline-flex items-center gap-2 font-semibold text-primary hover:underline" href={`mailto:${agency.email}`}><Mail className="h-4 w-4" /> {agency.email}</a></li>
              <li className="text-muted">{t("pfOperatingSince", { year: agency.since })}</li>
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

          <Card className="p-5">
            <h2 className="font-display text-[16px] font-bold">{t("pfWhatClientsSay")}</h2>
            <p className="mt-2 font-display text-[32px] font-extrabold leading-none">
              {agency.rating}<span className="text-[14px] text-muted">/5</span>
            </p>
            <p className="text-[11.5px] text-muted">{t("pfVerifiedReviews", { count: agency.reviews })}</p>
            <p className="mt-3 flex gap-0.5 text-gold">
              {Array.from({ length: 5 }).map((_, index) => (
                <Star className="h-4 w-4 fill-gold" key={index} />
              ))}
            </p>
            <p className="mt-3 text-[12px] leading-6 text-foreground/80">{t("pfAgencyQuote")}</p>
          </Card>

          <Card className="border-gold/40 bg-goldsoft/60 p-5">
            <h2 className="font-display text-[15px] font-extrabold">{t("pfAreYouAgency")}</h2>
            <p className="mt-1 text-[12px] leading-5 text-foreground/80">{t("pfAreYouAgencyBody")}</p>
            <Link className="mt-3 inline-flex h-10 items-center justify-center rounded-xl bg-gold px-4 text-[12.5px] font-bold text-deep" href="/agency">
              {t("pfOpenAgencyWorkspace")}
            </Link>
          </Card>
        </aside>
      </div>
    </main>
  )
}
