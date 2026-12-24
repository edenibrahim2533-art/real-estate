import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, ArrowRight, BadgeCheck, Globe, Mail, MapPin, Phone, Star } from "lucide-react"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { Avatar, Card, Metric, Pill } from "@/components/ee/ui"
import { etb } from "@/lib/ee-data"
import { directoryAgents, findAgent, listingsForAgent } from "@/lib/directory-data"

export function generateStaticParams() {
  return directoryAgents.map((agent) => ({ id: agent.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const agent = findAgent(id)
  if (!agent) return { title: "Agent | EthioEstate" }
  return {
    title: `${agent.name} | Real estate agent | EthioEstate`,
    description: `${agent.title} at ${agent.agencyName}. ${agent.about}`,
  }
}

const recentReviews = [
  { name: "Selam A.", text: "Very responsive and honest about every detail of the apartment. Made the paperwork easy.", stars: 5, time: "2 weeks ago" },
  { name: "Daniel B.", text: "Helped me compare three homes in one afternoon and never pushed me to bid more than I wanted.", stars: 5, time: "1 month ago" },
]

export default async function AgentProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const agent = findAgent(id)
  if (!agent) notFound()

  const agentListings = listingsForAgent(agent)

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8">
        <Link className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-muted hover:text-primary" href="/agents">
          <ArrowLeft className="h-4 w-4" /> All agents
        </Link>

        <section className="mt-4 rounded-3xl border border-line bg-white p-5 shadow-card sm:p-8">
          <div className="flex flex-wrap items-start gap-5">
            <Avatar alt={agent.name} size={96} src={agent.avatar} ring={false} />
            <div className="min-w-[220px] flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-[30px] font-extrabold leading-tight sm:text-[36px]">{agent.name}</h1>
                {agent.verified && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-oksoft px-2.5 py-1 text-[11px] font-bold text-ok">
                    <BadgeCheck className="h-3.5 w-3.5" /> KYC Verified
                  </span>
                )}
              </div>
              <p className="mt-1 text-[13.5px] font-semibold text-golddeep">{agent.title}</p>
              <p className="mt-0.5 text-[13px] text-muted">
                <Link className="font-semibold text-primary underline" href={`/agencies/${agent.agencySlug}`}>{agent.agencyName}</Link>
                {" "}· with EthioEstate since {agent.since}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Pill tone="gold">★ {agent.rating} · {agent.reviews} reviews</Pill>
                <Pill tone="green">{agent.deals} closed deals</Pill>
                <Pill tone="grey">{agent.listingNames.length > 0 ? `${agentListings.length} active listings` : "Buyer agency desk"}</Pill>
              </div>
            </div>
            <div className="flex w-full flex-col gap-2 sm:w-auto">
              <a
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-[13px] font-bold text-cream transition hover:bg-deep"
                href={`tel:${agent.phone.replace(/\s/g, "")}`}
              >
                <Phone className="h-4 w-4" /> {agent.phone}
              </a>
              <a
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line px-5 text-[13px] font-semibold transition hover:border-primary/40"
                href={`mailto:${agent.email}`}
              >
                <Mail className="h-4 w-4" /> {agent.email}
              </a>
              <Link
                className="inline-flex h-11 items-center justify-center rounded-xl border border-line px-5 text-[13px] font-semibold transition hover:border-primary/40"
                href="/messages"
              >
                Message in app
              </Link>
            </div>
          </div>
        </section>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Metric icon={<Star className="h-5 w-5" />} label="Client rating" tone="gold" value={`${agent.rating} / 5`} />
          <Metric icon={<BadgeCheck className="h-5 w-5" />} label="Deals closed" tone="green" value={agent.deals} />
          <Metric icon={<MapPin className="h-5 w-5" />} label="Service areas" value={agent.areas.length} />
          <Metric icon={<Globe className="h-5 w-5" />} label="Languages" value={agent.languages.length} />
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
          <div className="space-y-6">
            <Card className="p-6">
              <h2 className="font-display text-[20px] font-extrabold">About {agent.name.split(" ")[0]}</h2>
              <p className="mt-2 text-[13.5px] leading-7 text-foreground/80">{agent.about}</p>
              <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-surface/70 px-3 py-2.5">
                  <dt className="text-[11px] text-muted">Service areas</dt>
                  <dd className="mt-0.5 font-semibold text-foreground">{agent.areas.join(" · ")}</dd>
                </div>
                <div className="rounded-xl bg-surface/70 px-3 py-2.5">
                  <dt className="text-[11px] text-muted">Languages</dt>
                  <dd className="mt-0.5 font-semibold text-foreground">{agent.languages.join(" · ")}</dd>
                </div>
              </dl>
            </Card>

            <section>
              <div className="flex items-end justify-between gap-3">
                <h2 className="font-display text-[20px] font-extrabold">Active listings</h2>
                <Link className="text-[12.5px] font-semibold text-primary" href="/search">Search all homes →</Link>
              </div>
              {agentListings.length > 0 ? (
                <ul className="mt-3 grid gap-4 sm:grid-cols-2">
                  {agentListings.map((listing) => (
                    <li key={listing.slug}>
                      <Link
                        className="group flex gap-4 rounded-2xl border border-line bg-white p-4 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift"
                        href={`/properties/${listing.slug}`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img alt={listing.title} className="h-24 w-28 shrink-0 rounded-xl object-cover" src={listing.image} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13.5px] font-bold">{listing.title}</span>
                          <span className="mt-0.5 block truncate text-[11.5px] text-muted">{listing.location}</span>
                          <span className="mt-1 block font-display text-[16px] font-extrabold text-primary">
                            {etb(listing.price)}
                            {listing.purpose === "rent" && <span className="text-[10.5px] font-medium text-muted"> /month</span>}
                          </span>
                          <span className="mt-1 block text-[11px] text-muted">{listing.beds} beds · {listing.baths} baths · {listing.area} m²</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <Card className="mt-3 p-5">
                  <p className="text-[13px] font-bold">Currently working on buyer and tenant representation</p>
                  <p className="mt-1 text-[12.5px] leading-6 text-muted">
                    {agent.name} does not have public listings right now, but can shortlist verified homes that match your brief.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream" href="/search">
                      Browse verified homes <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link className="inline-flex h-10 items-center rounded-xl border border-line px-4 text-[12.5px] font-semibold" href={`/agencies/${agent.agencySlug}`}>
                      See {agent.agencyName}
                    </Link>
                  </div>
                </Card>
              )}
            </section>

            <section>
              <h2 className="font-display text-[20px] font-extrabold">Client reviews</h2>
              <ul className="mt-3 grid gap-4 sm:grid-cols-2">
                {recentReviews.map((review) => (
                  <li key={review.name}>
                    <Card className="h-full p-5">
                      <div className="flex items-center gap-2">
                        <p className="text-[12.5px] font-bold">{review.name}</p>
                        <span className="flex gap-0.5 text-gold" aria-label={`${review.stars} out of 5 stars`}>
                          {Array.from({ length: review.stars }).map((_, index) => (
                            <Star className="h-3 w-3 fill-gold" key={index} />
                          ))}
                        </span>
                        <span className="ml-auto text-[10.5px] text-muted">{review.time}</span>
                      </div>
                      <p className="mt-2 text-[12.5px] leading-6 text-foreground/80">“{review.text}”</p>
                      <Pill className="mt-3" tone="green">✓ Verified client</Pill>
                    </Card>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <aside className="space-y-5">
            <Card className="p-5">
              <h2 className="font-display text-[16px] font-bold">Working with {agent.name.split(" ")[0]}</h2>
              <ul className="mt-3 space-y-2 text-[12.5px] leading-5 text-foreground/80">
                <li className="flex gap-2"><span className="text-ok">✓</span> KYC and licence verified by EthioEstate</li>
                <li className="flex gap-2"><span className="text-ok">✓</span> Phone numbers masked until you choose to share</li>
                <li className="flex gap-2"><span className="text-ok">✓</span> Offers and contracts signed in-app</li>
                <li className="flex gap-2"><span className="text-ok">✓</span> Payments protected by the EthioEstate wallet</li>
              </ul>
            </Card>
            <Card className="border-gold/40 bg-goldsoft/60 p-5">
              <h2 className="font-display text-[15px] font-extrabold">Evaluating an agent?</h2>
              <p className="mt-1 text-[12px] leading-5 text-foreground/80">
                Compare all licensed agents and their agencies in the directory.
              </p>
              <div className="mt-3 grid gap-2">
                <Link className="inline-flex h-10 items-center justify-center rounded-xl bg-gold px-4 text-[12.5px] font-bold text-deep" href="/agencies">
                  Browse agencies
                </Link>
                <Link className="inline-flex h-10 items-center justify-center rounded-xl border border-line bg-white px-4 text-[12.5px] font-semibold" href="/agents">
                  All agents
                </Link>
              </div>
            </Card>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
