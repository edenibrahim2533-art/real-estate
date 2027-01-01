"use client"

import Link from "next/link"
import { ArrowRight, BadgeCheck, Briefcase, Building2, MapPin } from "lucide-react"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { Metric, Pill } from "@/components/ee/ui"
import { useTranslation } from "@/i18n-context"
import { etb } from "@/lib/ee-data"
import { PROJECT_STATUS_LABELS, type ProjectCard } from "@/lib/project-view"

interface DeveloperRow {
  id: string
  slug: string
  name: string
  verified: boolean
  kycStatus: string
  projects: number
}

function statusLabel(kycStatus: string, verified: boolean): { label: string; tone: "green" | "gold" | "grey" } {
  if (verified) return { label: "KYC verified", tone: "green" }
  if (kycStatus === "pending") return { label: "Verification pending", tone: "gold" }
  if (kycStatus === "rejected") return { label: "Verification rejected", tone: "grey" }
  return { label: "Verification not submitted", tone: "grey" }
}

export function DevelopersIndex({
  developers,
  projects,
}: {
  developers: DeveloperRow[]
  projects: ProjectCard[]
}) {
  const { t } = useTranslation()
  const pipeline = projects.reduce((sum, project) => sum + project.totalUnits, 0)
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[12px] text-muted">
          <Link className="hover:text-primary" href="/">{t("breadcrumbHome")}</Link>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-foreground">{t("breadcrumbDevelopers")}</span>
        </nav>
        <div className="mt-3 max-w-2xl">
          <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-golddeep">{t("developersEyebrow")}</p>
          <h1 className="mt-2 font-display text-[30px] font-extrabold leading-tight sm:text-[36px]">
            {t("developersTitle")}
          </h1>
          <p className="mt-3 text-[14px] leading-7 text-muted">{t("developersSubtitle")}</p>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Metric icon={<Briefcase className="h-5 w-5" />} label={t("developersMetricDevelopers")} value={developers.length} />
          <Metric icon={<BadgeCheck className="h-5 w-5" />} label={t("developersMetricVerified")} tone="green" value={developers.filter((d) => d.verified).length} />
          <Metric icon={<Building2 className="h-5 w-5" />} label={t("developersMetricProjects")} tone="gold" value={projects.length} />
          <Metric label={t("developersMetricPipeline")} value={pipeline} />
        </div>

        {developers.length === 0 ? (
          <p className="mt-8 rounded-2xl border border-dashed border-line bg-card p-10 text-center text-[13px] text-muted">
            {t("agentsEmptyTitle")}
          </p>
        ) : (
          <div className="mt-8 grid gap-5 lg:grid-cols-2">
            {developers.map((developer) => {
              const status = statusLabel(developer.kycStatus, developer.verified)
              return (
                <article className="flex flex-col gap-4 rounded-2xl border border-line bg-card p-5 shadow-card" key={developer.id}>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-[18px] font-extrabold text-foreground">{developer.name}</h2>
                    <Pill tone={status.tone}>{status.label}</Pill>
                  </div>
                  <div className="flex items-center gap-2 text-[12.5px] text-foreground/80">
                    <Building2 className="h-4 w-4 text-muted" />
                    {developer.projects === 1 ? "1 listed project" : `${developer.projects} listed projects`}
                  </div>
                  <Link
                    className="mt-auto inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-line px-4 text-[12.5px] font-bold text-foreground transition hover:border-primary/40 hover:text-primary"
                    href={`/developers/${developer.slug}`}
                  >
                    {t("developersViewProfile")} <ArrowRight className="h-4 w-4" />
                  </Link>
                </article>
              )
            })}
          </div>
        )}

        <section className="mt-8 rounded-2xl border border-line bg-card p-5 shadow-card">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-[20px] font-extrabold">{t("developersMarketplaceTitle")}</h2>
              <p className="mt-1 text-[12.5px] text-muted">{t("developersMarketplaceBody")}</p>
            </div>
            <Link className="inline-flex h-10 items-center gap-2 rounded-xl border border-line px-4 text-[12.5px] font-semibold" href="/projects">
              {t("developersAllProjects")} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {projects.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-line bg-surface/50 p-6 text-center text-[13px] text-muted">
              {t("featuredEmpty")}
            </p>
          ) : (
            <ul className="mt-4 grid gap-4 sm:grid-cols-3">
              {projects.slice(0, 3).map((project) => (
                <li key={project.slug}>
                  <Link className="group block overflow-hidden rounded-2xl border border-line bg-card shadow-card transition hover:-translate-y-0.5 hover:shadow-lift" href={`/projects/${project.slug}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img alt={project.name} className="h-36 w-full object-cover" src={project.image ?? "/images/interior.png"} />
                    <div className="p-4">
                      <p className="text-[13.5px] font-bold">{project.name}</p>
                      <p className="flex items-center gap-1 text-[11.5px] text-muted">
                        <MapPin className="h-3 w-3" /> {project.locationLabel}
                      </p>
                      <p className="mt-1 font-display text-[15px] font-extrabold text-primary">
                        {t("homeFromPrice", { price: etb(project.priceFromEtb) })}
                      </p>
                      <p className="mt-2 inline-flex items-center gap-1 text-[11.5px] font-semibold text-ok">
                        {PROJECT_STATUS_LABELS[project.status] ?? project.status}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
