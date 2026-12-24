import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, BadgeCheck, MapPin } from "lucide-react"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { Avatar, Metric, Pill } from "@/components/ee/ui"
import { directoryOwners } from "@/lib/directory-data"

export const metadata: Metadata = {
  title: "Verified property owners in Ethiopia | EthioEstate",
  description:
    "Meet verified property owners and corporate landlords listing on EthioEstate, with Carta-checked titles and delegated agents.",
}

export default function OwnersPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[12px] text-muted">
          <Link className="hover:text-primary" href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-foreground">Property owners</span>
        </nav>
        <div className="mt-3 max-w-2xl">
          <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-golddeep">Owners</p>
          <h1 className="mt-2 font-display text-[36px] font-extrabold leading-tight sm:text-[42px]">
            Verified property owners
          </h1>
          <p className="mt-3 text-[14px] leading-7 text-muted">
            Owners and corporate landlords with KYC-verified identities and Carta-checked titles. Verified owners respond to
            offers faster and can delegate authorized agents to manage viewings.
          </p>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Metric label="Owners on EthioEstate" value="4,215" />
          <Metric icon={<BadgeCheck className="h-5 w-5" />} label="KYC verified" tone="green" value="3,940" />
          <Metric label="Corporate owners" tone="gold" value="286" />
          <Metric label="Properties listed" value="9,110" />
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {directoryOwners.map((owner) => (
            <article className="flex h-full flex-col rounded-2xl border border-line bg-white p-5 shadow-card" key={owner.id}>
              <div className="flex items-start gap-4">
                <Avatar alt={owner.name} size={56} src={owner.avatar} ring={false} />
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-[17px] font-extrabold leading-tight">{owner.name}</h2>
                  <p className="text-[11.5px] text-muted">{owner.kind} · since {owner.since}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <Pill tone={owner.verified ? "green" : "gold"}>{owner.verified ? "Verified owner" : "Verification review"}</Pill>
                    <Pill tone="grey">{owner.properties} properties</Pill>
                  </div>
                </div>
              </div>
              <p className="mt-4 flex items-start gap-1.5 text-[12px] text-foreground/80">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted" /> {owner.areas.join(" · ")}
              </p>
              <p className="mt-3 flex-1 text-[12.5px] leading-6 text-muted">{owner.about}</p>
              <Link
                className="mt-4 inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line px-4 text-[12.5px] font-bold text-foreground transition hover:border-primary/40 hover:text-primary"
                href={`/search?location=${encodeURIComponent(owner.areas[0] ?? "")}`}
              >
                View homes in {owner.areas[0]} <ArrowRight className="h-4 w-4" />
              </Link>
            </article>
          ))}
        </div>

        <section className="mt-8 flex flex-wrap items-center gap-4 rounded-2xl bg-gradient-to-r from-deep to-forest p-6 text-cream">
          <div className="min-w-0 flex-1">
            <p className="font-display text-[20px] font-extrabold">Are you a property owner?</p>
            <p className="mt-1 max-w-2xl text-[13px] leading-6 text-cream/75">
              List your property, verify your title deed and manage offers, leases and payouts from your owner workspace.
            </p>
          </div>
          <Link className="inline-flex h-11 items-center gap-2 rounded-xl bg-gold px-5 text-[13px] font-bold text-deep transition hover:bg-[#e2b053]" href="/owner">
            Open owner portal <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
