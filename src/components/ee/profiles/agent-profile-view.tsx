"use client"

import Link from "next/link"
import { ArrowLeft, ArrowRight, BadgeCheck, Building2, CalendarDays, Mail, MapPin, Phone, Star } from "lucide-react"
import { Avatar, Card, Metric, Pill } from "@/components/ee/ui"
import { useTranslation } from "@/i18n-context"
import type { PublicAgentProfile } from "@/lib/directory-store"

const etb = (value: number) => `ETB ${value.toLocaleString("en-US")}`

const AVAILABILITY_TONE: Record<string, { key: string; tone: "green" | "gold" | "grey" }> = {
  available: { key: "pfAvailableNow", tone: "green" },
  busy: { key: "pfBusy", tone: "gold" },
  offline: { key: "pfOffline", tone: "grey" },
}

export function AgentProfileView({ agent }: { agent: PublicAgentProfile }) {
  const { t } = useTranslation()
  const availability = AVAILABILITY_TONE[agent.status] ?? AVAILABILITY_TONE.offline
  const sinceYear = new Date(agent.since).getFullYear()

  return (
    <main className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8">
      <Link className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-muted hover:text-primary" href="/agents">
        <ArrowLeft className="h-4 w-4" /> {t("pfAllAgents")}
      </Link>

      <section className="mt-4 rounded-3xl border border-line bg-card p-5 shadow-card sm:p-8">
        <div className="flex flex-wrap items-start gap-5">
          <Avatar alt={agent.name} size={96} src={agent.avatar} ring={false} />
          <div className="min-w-[220px] flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-[30px] font-extrabold leading-tight sm:text-[36px]">{agent.name}</h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-oksoft px-2.5 py-1 text-[11px] font-bold text-ok">
                <BadgeCheck className="h-3.5 w-3.5" /> {t("pfKycVerified")}
              </span>
              <Pill tone={availability.tone}>{t(availability.key)}</Pill>
            </div>
            <p className="mt-1 flex items-center gap-1.5 text-[13.5px] font-semibold text-golddeep">
              <Building2 className="h-4 w-4" /> {agent.agency}
            </p>
            <p className="mt-0.5 flex items-center gap-1.5 text-[13px] text-muted">
              <CalendarDays className="h-3.5 w-3.5" /> {t("pfWithSince", { year: sinceYear })}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {agent.phone && (
                <a
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-[13px] font-bold text-cream transition hover:bg-deep"
                  href={`tel:${agent.phone.replace(/\s/g, "")}`}
                >
                  <Phone className="h-4 w-4" /> {agent.phone}
                </a>
              )}
              <a
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-line px-4 text-[13px] font-semibold text-foreground transition hover:border-primary/40 hover:text-primary"
                href={`mailto:${agent.email}`}
              >
                <Mail className="h-4 w-4" /> {t("pfEmailAgent")}
              </a>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Metric icon={<Star className="h-5 w-5" />} label={t("pfActiveListings")} tone="gold" value={agent.listingCount} />
        <Metric icon={<MapPin className="h-5 w-5" />} label={t("pfAreasCovered")} tone="green" value={agent.neighborhoods.length} />
        <Metric icon={<BadgeCheck className="h-5 w-5" />} label={t("pfIdentityChecks")} tone="green" value={1} />
        <Metric icon={<CalendarDays className="h-5 w-5" />} label={t("pfSinceMetric")} tone="gold" value={sinceYear} />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section aria-label={t("pfActiveListings")}>
          <h2 className="font-display text-[19px] font-extrabold">{t("pfActiveListings")}</h2>
          {agent.listings.length === 0 ? (
            <Card className="mt-3 border-dashed p-8 text-center">
              <p className="text-[13px] text-muted">
                {t("pfNoListings", { name: agent.name })}{" "}
                <Link className="font-semibold text-primary underline" href="/search">
                  {t("pfBrowseOtherHomes")}
                </Link>
                .
              </p>
            </Card>
          ) : (
            <ul className="mt-3 grid gap-4 sm:grid-cols-2">
              {agent.listings.map((property) => (
                <li key={property.id}>
                  <Link
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-card transition hover:-translate-y-0.5 hover:shadow-lift"
                    href={`/properties/${property.slug ?? property.id}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      alt={property.title}
                      className="h-40 w-full object-cover"
                      src={property.images?.[0] ?? "/images/apartment.png"}
                    />
                    <div className="flex flex-1 flex-col p-4">
                      <p className="font-display text-[15px] font-extrabold text-foreground">{property.title}</p>
                      <p className="mt-1 flex items-center gap-1 text-[12px] text-muted">
                        <MapPin className="h-3.5 w-3.5" /> {property.location?.subcity || property.location?.city}
                      </p>
                      <p className="mt-2 font-display text-[16px] font-extrabold text-primary">
                        {etb(property.priceEtb)}
                        {property.purpose === "rent" && <span className="text-[11.5px] font-semibold text-muted"> {t("pfPerMonth")}</span>}
                      </p>
                      <p className="mt-1 text-[11.5px] text-muted">
                        {t("pfBedBathArea", { beds: property.bedrooms, baths: property.bathrooms, area: property.areaSqm })}
                      </p>
                      <span className="mt-3 inline-flex items-center gap-1 text-[12px] font-bold text-primary">
                        {t("pfViewProperty")} <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside className="space-y-5">
          <Card className="p-4">
            <h2 className="font-display text-[15px] font-bold">{t("pfCoverage")}</h2>
            <p className="mt-1 text-[11.5px] text-muted">{t("pfCoverageHint")}</p>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {(agent.areas.length > 0 ? agent.areas : agent.neighborhoods).map((area) => (
                <li key={area}>
                  <Pill tone="green">{area}</Pill>
                </li>
              ))}
              {agent.areas.length === 0 && agent.neighborhoods.length === 0 && (
                <li className="text-[12px] text-muted">{t("pfNoAreas")}</li>
              )}
            </ul>
          </Card>

          <Card className="border-gold/40 bg-goldsoft/60 p-4">
            <p className="flex items-center gap-2 font-display text-[14px] font-bold">
              <BadgeCheck className="h-4 w-4 text-golddeep" /> {t("pfVerifiedBefore")}
            </p>
            <p className="mt-1.5 text-[11.5px] leading-5 text-foreground/80">{t("pfVerifiedBeforeBody")}</p>
          </Card>
        </aside>
      </div>
    </main>
  )
}
