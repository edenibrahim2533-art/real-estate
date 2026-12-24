import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, ArrowRight, BadgeCheck, Building2, Check, Mail, MapPin, Phone } from "lucide-react"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { Card, Pill, Progress } from "@/components/ee/ui"
import { etb, projects } from "@/lib/ee-data"
import { directoryDevelopers, findDeveloper } from "@/lib/directory-data"

export function generateStaticParams() {
  return directoryDevelopers.map((developer) => ({ slug: developer.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const developer = findDeveloper(slug)
  if (!developer) return { title: "Developer | EthioEstate" }
  return {
    title: `${developer.name} | Developer profile | EthioEstate`,
    description: developer.tagline,
  }
}

export default async function DeveloperProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const developer = findDeveloper(slug)
  if (!developer) notFound()

  const developerProjects = projects.filter((project) => developer.projectSlugs.includes(project.slug))

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8">
        <Link className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-muted hover:text-primary" href="/developers">
          <ArrowLeft className="h-4 w-4" /> All developers
        </Link>

        <section className="relative mt-4 overflow-hidden rounded-3xl border border-line shadow-card">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt="" className="h-56 w-full object-cover sm:h-72" src={developer.cover} />
          <div className="absolute inset-0 bg-gradient-to-t from-forest via-forest/70 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5 text-cream sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <Pill tone={developer.verified ? "green" : "gold"}>{developer.verified ? "Verified developer" : "Permit review in progress"}</Pill>
              <Pill tone="gold">Registered · since {developer.founded}</Pill>
            </div>
            <h1 className="mt-3 font-display text-[32px] font-extrabold leading-tight sm:text-[42px]">{developer.name}</h1>
            <p className="mt-1 max-w-2xl text-[13.5px] leading-6 text-cream/80">{developer.tagline}</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] text-cream/85">
              <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> {developer.hq}</span>
              <span className="inline-flex items-center gap-1.5"><Building2 className="h-3.5 w-3.5" /> {developer.deliveredUnits} units delivered</span>
              <span className="inline-flex items-center gap-1.5"><BadgeCheck className="h-3.5 w-3.5" /> {developer.licenses.length} licences on file</span>
            </div>
          </div>
        </section>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
          <div className="space-y-6">
            <Card className="p-6">
              <h2 className="font-display text-[20px] font-extrabold">About the developer</h2>
              <p className="mt-2 text-[13.5px] leading-7 text-foreground/80">{developer.about}</p>
            </Card>

            <section>
              <h2 className="font-display text-[20px] font-extrabold">Off-plan projects</h2>
              {developerProjects.length > 0 ? (
                <ul className="mt-3 grid gap-5 sm:grid-cols-2">
                  {developerProjects.map((project) => (
                    <li key={project.slug}>
                      <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-card">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img alt={project.name} className="h-40 w-full object-cover" src={project.image} />
                        <div className="flex flex-1 flex-col p-5">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="font-display text-[17px] font-extrabold">{project.name}</h3>
                            <Pill tone="gold">{project.status}</Pill>
                          </div>
                          <p className="mt-1 text-[12px] text-muted">{project.location}</p>
                          <p className="mt-2 font-display text-[17px] font-extrabold text-primary">From {etb(project.priceFrom)}</p>
                          <p className="mt-1 text-[11.5px] text-muted">{project.beds} · {project.area} · {project.units} units</p>
                          <div className="mt-3">
                            <p className="flex items-center justify-between text-[11px] font-semibold text-muted">
                              <span>Construction progress</span><span>{project.progress}%</span>
                            </p>
                            <Progress className="mt-1.5" value={project.progress} />
                          </div>
                          <Link
                            className="mt-4 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream transition hover:bg-deep"
                            href={`/projects/${project.slug}`}
                          >
                            Explore project <ArrowRight className="h-4 w-4" />
                          </Link>
                        </div>
                      </article>
                    </li>
                  ))}
                </ul>
              ) : (
                <Card className="mt-3 p-5">
                  <p className="text-[13px] font-bold">No active public projects right now</p>
                  <p className="mt-1 text-[12.5px] leading-6 text-muted">
                    All {developer.deliveredUnits} units delivered by this developer have been handed over. New launches will appear here once permits are confirmed.
                  </p>
                  <Link className="mt-3 inline-flex h-10 items-center gap-2 rounded-xl border border-line px-4 text-[12.5px] font-semibold" href="/projects">
                    Browse other projects <ArrowRight className="h-4 w-4" />
                  </Link>
                </Card>
              )}
            </section>
          </div>

          <aside className="space-y-5">
            <Card className="p-5">
              <h2 className="font-display text-[16px] font-bold">Licences &amp; compliance</h2>
              <ul className="mt-3 space-y-2 text-[12.5px] text-foreground/80">
                {developer.licenses.map((license) => (
                  <li className="flex items-start gap-2" key={license}>
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-ok" /> {license}
                  </li>
                ))}
              </ul>
            </Card>

            <Card className="p-5">
              <h2 className="font-display text-[16px] font-bold">Contact the sales desk</h2>
              <ul className="mt-3 space-y-2 text-[12.5px]">
                <li><a className="inline-flex items-center gap-2 font-semibold text-primary hover:underline" href={`tel:${developer.phone.replace(/\s/g, "")}`}><Phone className="h-4 w-4" /> {developer.phone}</a></li>
                <li><a className="inline-flex items-center gap-2 font-semibold text-primary hover:underline" href={`mailto:${developer.email}`}><Mail className="h-4 w-4" /> {developer.email}</a></li>
              </ul>
              <div className="mt-4 grid gap-2">
                <Link className="inline-flex h-11 items-center justify-center rounded-xl bg-primary text-[13px] font-bold text-cream transition hover:bg-deep" href="/projects">
                  View all projects
                </Link>
                {developer.agencySlug && (
                  <Link className="inline-flex h-11 items-center justify-center rounded-xl border border-line text-[13px] font-semibold transition hover:border-primary/40" href={`/agencies/${developer.agencySlug}`}>
                    Visit agency profile
                  </Link>
                )}
              </div>
            </Card>

            <Card className="p-5">
              <h2 className="font-display text-[16px] font-bold">Delivery record</h2>
              <dl className="mt-3 grid grid-cols-2 gap-2 text-[12px]">
                <div className="rounded-xl bg-surface/70 px-3 py-2">
                  <dt className="text-[10.5px] text-muted">Units delivered</dt>
                  <dd className="font-display text-[18px] font-extrabold">{developer.deliveredUnits}</dd>
                </div>
                <div className="rounded-xl bg-goldsoft/70 px-3 py-2">
                  <dt className="text-[10.5px] text-muted">Units in pipeline</dt>
                  <dd className="font-display text-[18px] font-extrabold">{developer.unitsPipeline}</dd>
                </div>
              </dl>
            </Card>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
