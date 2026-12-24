import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, BadgeCheck, Briefcase, Building2, Check, MapPin } from "lucide-react"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { Metric, Pill } from "@/components/ee/ui"
import { etb, projects } from "@/lib/ee-data"
import { directoryDevelopers } from "@/lib/directory-data"

export const metadata: Metadata = {
  title: "Developers and off-plan projects in Ethiopia | EthioEstate",
  description:
    "Meet registered developers on EthioEstate, review permits and explore their off-plan projects across Addis Ababa.",
}

export default function DevelopersPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[12px] text-muted">
          <Link className="hover:text-primary" href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-foreground">Developers &amp; projects</span>
        </nav>
        <div className="mt-3 max-w-2xl">
          <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-golddeep">Developers</p>
          <h1 className="mt-2 font-display text-[36px] font-extrabold leading-tight sm:text-[42px]">
            Registered developers &amp; their projects
          </h1>
          <p className="mt-3 text-[14px] leading-7 text-muted">
            Builders on EthioEstate have permits and escrow accounts on file. Open a developer to see their off-plan projects,
            delivery progress and payment plans.
          </p>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Metric icon={<Briefcase className="h-5 w-5" />} label="Developers" value={directoryDevelopers.length} />
          <Metric icon={<BadgeCheck className="h-5 w-5" />} label="Verified developers" tone="green" value={directoryDevelopers.filter((d) => d.verified).length} />
          <Metric icon={<Building2 className="h-5 w-5" />} label="Off-plan projects" tone="gold" value={projects.length} />
          <Metric label="Units in pipeline" value={directoryDevelopers.reduce((sum, d) => sum + d.unitsPipeline, 0)} />
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          {directoryDevelopers.map((developer) => (
            <article className="flex flex-col gap-4 overflow-hidden rounded-2xl border border-line bg-white p-5 shadow-card" key={developer.slug}>
              <div className="flex flex-wrap items-start gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img alt={developer.name} className="h-24 w-32 rounded-xl object-cover" src={developer.cover} />
                <div className="min-w-[200px] flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-[18px] font-extrabold text-foreground">{developer.name}</h2>
                    <Pill tone={developer.verified ? "green" : "gold"}>{developer.verified ? "Verified" : "Permit review"}</Pill>
                  </div>
                  <p className="mt-1 text-[12.5px] text-muted">{developer.tagline}</p>
                  <p className="mt-2 flex items-center gap-1.5 text-[12px] text-foreground/80">
                    <MapPin className="h-3.5 w-3.5 text-muted" /> {developer.hq} · founded {developer.founded}
                  </p>
                </div>
              </div>
              <ul className="grid grid-cols-3 gap-2 text-center">
                <li className="rounded-xl bg-surface/70 px-2 py-2">
                  <p className="text-[10.5px] text-muted">Projects</p>
                  <p className="font-display text-[16px] font-extrabold">{developer.projectSlugs.length}</p>
                </li>
                <li className="rounded-xl bg-surface/70 px-2 py-2">
                  <p className="text-[10.5px] text-muted">Delivered units</p>
                  <p className="font-display text-[16px] font-extrabold">{developer.deliveredUnits}</p>
                </li>
                <li className="rounded-xl bg-surface/70 px-2 py-2">
                  <p className="text-[10.5px] text-muted">In pipeline</p>
                  <p className="font-display text-[16px] font-extrabold">{developer.unitsPipeline}</p>
                </li>
              </ul>
              <Link
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream transition hover:bg-deep"
                href={`/developers/${developer.slug}`}
              >
                View developer &amp; projects <ArrowRight className="h-4 w-4" />
              </Link>
            </article>
          ))}
        </div>

        <section className="mt-8 rounded-2xl border border-line bg-white p-5 shadow-card">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-[20px] font-extrabold">Off-plan projects on the marketplace</h2>
              <p className="mt-1 text-[12.5px] text-muted">Each project page has its own units, floor plans, location, construction progress and developer pages.</p>
            </div>
            <Link className="inline-flex h-10 items-center gap-2 rounded-xl border border-line px-4 text-[12.5px] font-semibold" href="/projects">
              All projects <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <ul className="mt-4 grid gap-4 sm:grid-cols-3">
            {projects.map((project) => (
              <li key={project.slug}>
                <Link className="group block overflow-hidden rounded-2xl border border-line bg-card shadow-card transition hover:-translate-y-0.5 hover:shadow-lift" href={`/projects/${project.slug}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img alt={project.name} className="h-36 w-full object-cover" src={project.image} />
                  <div className="p-4">
                    <p className="text-[13.5px] font-bold">{project.name}</p>
                    <p className="text-[11.5px] text-muted">{project.developer} · {project.location}</p>
                    <p className="mt-1 font-display text-[15px] font-extrabold text-primary">From {etb(project.priceFrom)}</p>
                    <p className="mt-2 inline-flex items-center gap-1 text-[11.5px] font-semibold text-ok"><Check className="h-3.5 w-3.5" /> {project.status}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
