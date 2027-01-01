"use client"

import Link from "next/link"
import { ArrowLeft, ArrowRight, Building2, Mail, MapPin, Phone } from "lucide-react"
import { Card, Pill, Progress } from "@/components/ee/ui"
import { useTranslation } from "@/i18n-context"
import { etb } from "@/lib/ee-data"
import type { PublicDeveloper } from "@/lib/directory-store"
import { PROJECT_STATUS_LABELS, type ProjectCard } from "@/lib/project-view"

interface DeveloperProjectRow {
  id: string
  slug: string
  name: string
  status: string
  units: number
  available: number
  progress: number
  card: ProjectCard | null
}

function statusLabel(kycStatus: string, verified: boolean): { labelKey: string; tone: "green" | "gold" | "grey" } {
  if (verified) return { labelKey: "kycStatusVerified", tone: "green" }
  if (kycStatus === "pending") return { labelKey: "kycStatusPending", tone: "gold" }
  if (kycStatus === "rejected") return { labelKey: "kycStatusRejected", tone: "grey" }
  return { labelKey: "kycStatusNone", tone: "grey" }
}

export function DeveloperProfileView({
  developer,
  projects,
}: {
  developer: PublicDeveloper
  projects: DeveloperProjectRow[]
}) {
  const { t } = useTranslation()
  const status = statusLabel(developer.kycStatus, developer.verified)
  const totalUnits = projects.reduce((sum, project) => sum + project.units, 0)
  return (
    <main className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8">
      <Link className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-muted hover:text-primary" href="/developers">
        <ArrowLeft className="h-4 w-4" /> {t("pfAllDevelopers")}
      </Link>

      <section className="mt-4 rounded-3xl border border-line bg-card p-6 shadow-card">
        <div className="flex flex-wrap items-center gap-2">
          <Pill tone={status.tone}>{t(status.labelKey)}</Pill>
          <Pill tone="grey">{developer.projects.length} {t("developersProjects")}</Pill>
          <Pill tone="grey">{totalUnits} {t("pfUnitsPipelineLabel")}</Pill>
        </div>
        <h1 className="mt-3 font-display text-[28px] font-extrabold leading-tight sm:text-[34px]">{developer.name}</h1>
        <p className="mt-1 text-[12.5px] text-muted">{developer.contactName}</p>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <section>
          <h2 className="font-display text-[20px] font-extrabold">{t("pfOffPlanProjects")}</h2>
          {projects.length > 0 ? (
            <ul className="mt-3 grid gap-5 sm:grid-cols-2">
              {projects.map((project) => (
                <li key={project.id}>
                  <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-card">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img alt={project.name} className="h-36 w-full object-cover" src={project.card?.image ?? "/images/interior.png"} />
                    <div className="flex flex-1 flex-col p-4">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-[16px] font-extrabold">{project.name}</h3>
                        <Pill tone="gold">{PROJECT_STATUS_LABELS[project.status] ?? project.status}</Pill>
                      </div>
                      {project.card && <p className="mt-1 text-[12px] text-muted">{project.card.locationLabel}</p>}
                      {project.card && (
                        <p className="mt-2 font-display text-[16px] font-extrabold text-primary">
                          {t("pfFromPrice", { price: etb(project.card.priceFromEtb) })}
                        </p>
                      )}
                      <p className="mt-1 text-[11.5px] text-muted">
                        {project.units} {t("pfUnitsCount", { count: project.units }).replace(/^.*?\d+\s*/, "")} · {project.available} {t("searchAvailableOnly")}
                      </p>
                      <div className="mt-3">
                        <p className="flex items-center justify-between text-[11px] font-semibold text-muted">
                          <span>{t("pfConstructionProgress")}</span><span>{project.progress}%</span>
                        </p>
                        <Progress className="mt-1.5" value={project.progress} />
                      </div>
                      <Link className="mt-4 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream transition hover:bg-deep" href={`/projects/${project.slug}`}>
                        {t("pfExploreProject")} <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          ) : (
            <Card className="mt-3 p-5">
              <p className="text-[13px] font-bold">{t("pfNoProjects")}</p>
              <Link className="mt-3 inline-flex h-10 items-center gap-2 rounded-xl border border-line px-4 text-[12.5px] font-semibold" href="/projects">
                {t("pfOtherProjects")} <ArrowRight className="h-4 w-4" />
              </Link>
            </Card>
          )}
        </section>

        <aside className="space-y-5">
          <Card className="p-5">
            <h2 className="font-display text-[16px] font-bold">{t("pfContactSales")}</h2>
            <ul className="mt-3 space-y-2 text-[12.5px]">
              {developer.phone && (
                <li><a className="inline-flex items-center gap-2 font-semibold text-primary hover:underline" href={`tel:${developer.phone.replace(/\s/g, "")}`}><Phone className="h-4 w-4" /> {developer.phone}</a></li>
              )}
              <li><a className="inline-flex items-center gap-2 font-semibold text-primary hover:underline" href={`mailto:${developer.email}`}><Mail className="h-4 w-4" /> {developer.email}</a></li>
            </ul>
            <div className="mt-4 grid gap-2">
              <Link className="inline-flex h-11 items-center justify-center rounded-xl bg-primary text-[13px] font-bold text-cream transition hover:bg-deep" href="/projects">
                {t("pfViewAllProjects")}
              </Link>
            </div>
          </Card>
          <Card className="p-5">
            <h2 className="font-display text-[16px] font-bold">{t("pfDeliveryRecord")}</h2>
            <dl className="mt-3 grid grid-cols-2 gap-2 text-[12px]">
              <div className="rounded-xl bg-surface/70 px-3 py-2">
                <dt className="flex items-center gap-1 text-[10.5px] text-muted"><Building2 className="h-3 w-3" /> {t("developersProjects")}</dt>
                <dd className="font-display text-[18px] font-extrabold">{projects.length}</dd>
              </div>
              <div className="rounded-xl bg-goldsoft/70 px-3 py-2">
                <dt className="text-[10.5px] text-muted">{t("pfUnitsPipelineLabel")}</dt>
                <dd className="font-display text-[18px] font-extrabold">{totalUnits}</dd>
              </div>
            </dl>
          </Card>
        </aside>
      </div>
    </main>
  )
}
