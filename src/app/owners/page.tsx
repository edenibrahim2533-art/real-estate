import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, BadgeCheck, MapPin } from "lucide-react"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { Avatar, Metric, Pill } from "@/components/ee/ui"
import { listUsers } from "@/lib/data-store"
import { listPublishedListings } from "@/lib/catalogue"

export const metadata: Metadata = {
  title: "Property owners in Ethiopia | EthioEstate",
  description:
    "Property owners with accounts on EthioEstate. Verification shows the actual KYC review status on record.",
}

function kycLabel(status: string): { label: string; tone: "green" | "gold" | "grey" } {
  if (status === "verified") return { label: "KYC verified", tone: "green" }
  if (status === "pending") return { label: "Verification pending", tone: "gold" }
  if (status === "rejected") return { label: "Verification rejected", tone: "grey" }
  return { label: "Verification not submitted", tone: "grey" }
}

export default async function OwnersPage() {
  const [users, listings] = await Promise.all([listUsers(), listPublishedListings()])
  const owners = users.filter((user) => user.role === "owner" || user.role === "developer")
  const verified = owners.filter((owner) => owner.kycStatus === "verified").length
  const companies = owners.filter((owner) => owner.accountType === "company").length
  const listingCountByOwner = new Map<string, number>()
  for (const listing of listings) {
    const ownerId = (listing as { ownerId?: string }).ownerId
    if (ownerId) listingCountByOwner.set(ownerId, (listingCountByOwner.get(ownerId) ?? 0) + 1)
  }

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
            Property owners
          </h1>
          <p className="mt-3 text-[14px] leading-7 text-muted">
            Owners and developers with accounts on EthioEstate. Each badge shows the KYC status on record.
          </p>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Metric label="Owner accounts" value={owners.length} />
          <Metric icon={<BadgeCheck className="h-5 w-5" />} label="KYC verified" tone="green" value={verified} />
          <Metric label="Company accounts" tone="gold" value={companies} />
          <Metric label="Published listings" value={listings.length} />
        </div>

        {owners.length === 0 ? (
          <p className="mt-8 rounded-2xl border border-dashed border-line bg-card p-10 text-center text-[13px] text-muted">
            No owner accounts yet.
          </p>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {owners.map((owner) => {
              const status = kycLabel(owner.kycStatus)
              const count = listingCountByOwner.get(owner.id) ?? 0
              return (
                <article className="flex h-full flex-col rounded-2xl border border-line bg-card p-5 shadow-card" key={owner.id}>
                  <div className="flex items-start gap-4">
                    <Avatar alt={owner.name} size={56} src="/images/avatar-agent.png" ring={false} />
                    <div className="min-w-0 flex-1">
                      <h2 className="font-display text-[17px] font-extrabold leading-tight">{owner.name}</h2>
                      <p className="text-[11.5px] text-muted">
                        {owner.accountType === "company" ? owner.companyName || "Company account" : "Individual account"}
                        {owner.role === "developer" ? " · Developer" : ""}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <Pill tone={status.tone}>{status.label}</Pill>
                        <Pill tone="grey">{count === 1 ? "1 published listing" : `${count} published listings`}</Pill>
                      </div>
                    </div>
                  </div>
                  {owner.agency && (
                    <p className="mt-4 flex items-start gap-1.5 text-[12px] text-foreground/80">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted" /> {owner.agency}
                    </p>
                  )}
                  <Link
                    className="mt-auto inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line px-4 pt-0 text-[12.5px] font-bold text-foreground transition hover:border-primary/40 hover:text-primary"
                    href="/search"
                  >
                    Browse published listings <ArrowRight className="h-4 w-4" />
                  </Link>
                </article>
              )
            })}
          </div>
        )}

        <section className="mt-8 flex flex-wrap items-center gap-4 rounded-2xl bg-gradient-to-r from-deep to-forest p-6 text-cream">
          <div className="min-w-0 flex-1">
            <p className="font-display text-[20px] font-extrabold">Are you a property owner?</p>
            <p className="mt-1 max-w-2xl text-[13px] leading-6 text-cream/75">
              List your property, submit KYC and manage offers, leases and payouts from your owner workspace.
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
