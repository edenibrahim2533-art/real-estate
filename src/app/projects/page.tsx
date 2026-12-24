import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, BadgeCheck, Building2, MapPin, Ruler, TrendingUp } from "lucide-react"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { Pill, Progress } from "@/components/ee/ui"
import { etb, projects } from "@/lib/ee-data"

export const metadata: Metadata = {
  title: "Off-plan projects & new developments in Ethiopia | EthioEstate",
  description:
    "Explore verified off-plan developments across Addis Ababa with flexible payment plans, construction tracking and registered developers.",
}

export default function ProjectsPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-golddeep">New developments</p>
          <h1 className="mt-2 font-display text-[36px] font-extrabold leading-tight sm:text-[44px]">
            Off-plan projects across Ethiopia
          </h1>
          <p className="mt-3 text-[14px] leading-7 text-muted">
            Buy early from registered developers with verified permits, construction progress tracking and flexible
            installment plans.
          </p>
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          {projects.map((project) => (
            <article className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-card" key={project.slug}>
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img alt={project.name} className="h-48 w-full object-cover" src={project.image} />
                <span className="absolute left-3 top-3 rounded-full bg-gold px-2.5 py-1 text-[11px] font-bold text-deep">
                  {project.status}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h2 className="font-display text-[18px] font-extrabold text-foreground">{project.name}</h2>
                <p className="mt-1 flex items-center gap-1.5 text-[12.5px] text-muted">
                  <MapPin className="h-3.5 w-3.5" /> {project.location}
                </p>
                <p className="mt-3 font-display text-[18px] font-extrabold text-primary">From {etb(project.priceFrom)}</p>
                <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[12px] text-foreground/80">
                  <li className="inline-flex items-center gap-1.5"><Building2 className="h-3.5 w-3.5 text-muted" /> {project.units} units</li>
                  <li className="inline-flex items-center gap-1.5"><Ruler className="h-3.5 w-3.5 text-muted" /> {project.area}</li>
                  <li className="inline-flex items-center gap-1.5"><BadgeCheck className="h-3.5 w-3.5 text-ok" /> {project.developer}</li>
                </ul>
                <div className="mt-4">
                  <div className="flex items-center justify-between text-[11.5px] font-semibold text-muted">
                    <span className="inline-flex items-center gap-1.5"><TrendingUp className="h-3.5 w-3.5" /> Construction progress</span>
                    <span>{project.progress}%</span>
                  </div>
                  <Progress className="mt-2" value={project.progress} />
                </div>
                <div className="mt-5 flex items-center justify-between">
                  <Pill tone="green">{project.beds}</Pill>
                  <Link
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream transition hover:bg-deep"
                    href={`/projects/${project.slug}`}
                  >
                    View Project <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
