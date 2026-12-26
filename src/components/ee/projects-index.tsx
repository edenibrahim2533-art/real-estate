"use client"

import Link from "next/link"
import { ArrowRight, BadgeCheck, Building2, MapPin, Ruler, TrendingUp } from "lucide-react"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { Pill, Progress } from "@/components/ee/ui"
import { useTranslation } from "@/i18n-context"
import { formatETB } from "@/lib/format"
import { PROJECT_STATUS_LABELS, type ProjectCard } from "@/lib/project-view"

export function ProjectsIndex({ projects }: { projects: ProjectCard[] }) {
  const { t } = useTranslation()
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-golddeep">{t("projectsEyebrow")}</p>
          <h1 className="mt-2 font-display text-[36px] font-extrabold leading-tight text-balance sm:text-[44px]">
            {t("projectsTitle")}
          </h1>
          <p className="mt-3 text-[14px] leading-7 text-muted">{t("projectsSubtitle")}</p>
        </div>

        {projects.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-line bg-card p-8 text-center">
            <Building2 className="mx-auto h-8 w-8 text-muted" />
            <h2 className="mt-3 font-display text-[18px] font-extrabold text-foreground">No off-plan projects are published yet</h2>
            <p className="mx-auto mt-1 max-w-md text-[13px] leading-6 text-muted">
              Verified developers publish their developments here once unit inventory and construction milestones are set up.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 lg:grid-cols-3">
            {projects.map((project) => (
              <article className="flex flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-card" key={project.slug}>
                <div className="relative">
                  {project.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img alt={project.name} className="h-48 w-full object-cover" src={project.image} />
                  ) : (
                    <div className="grid h-48 w-full place-items-center bg-brandsoft">
                      <Building2 className="h-10 w-10 text-primary/50" />
                    </div>
                  )}
                  <span className="absolute left-3 top-3 rounded-full bg-gold px-2.5 py-1 text-[11px] font-bold text-deep">
                    {PROJECT_STATUS_LABELS[project.status] ?? project.status}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h2 className="font-display text-[18px] font-extrabold text-foreground">{project.name}</h2>
                  <p className="mt-1 flex items-center gap-1.5 text-[12.5px] text-muted">
                    <MapPin className="h-3.5 w-3.5" /> {project.locationLabel || "Addis Ababa"}
                  </p>
                  <p className="mt-3 font-display text-[18px] font-extrabold text-primary">
                    {t("homeFromPrice", { price: formatETB(project.priceFromEtb) })}
                  </p>
                  <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[12px] text-foreground/80">
                    <li className="inline-flex items-center gap-1.5">
                      <Building2 className="h-3.5 w-3.5 text-muted" /> {t("projectsUnits", { count: project.totalUnits })}
                    </li>
                    <li className="inline-flex items-center gap-1.5">
                      <Ruler className="h-3.5 w-3.5 text-muted" /> {project.areaLabel}
                    </li>
                    <li className="inline-flex items-center gap-1.5">
                      <BadgeCheck className="h-3.5 w-3.5 text-ok" /> {project.developerName}
                    </li>
                  </ul>
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-[11.5px] font-semibold text-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <TrendingUp className="h-3.5 w-3.5" /> {t("constructionProgress")}
                      </span>
                      <span>{project.progress}%</span>
                    </div>
                    <Progress className="mt-2" value={project.progress} />
                  </div>
                  <div className="mt-5 flex items-center justify-between gap-3">
                    <Pill tone="green">{project.bedroomsLabel}</Pill>
                    <Link
                      className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream transition hover:bg-deep"
                      href={`/projects/${project.slug}`}
                    >
                      {t("homeViewProject")} <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  )
}
