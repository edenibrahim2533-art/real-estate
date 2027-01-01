import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, Building2, FileText, TrendingUp, Wallet } from "lucide-react"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { listPublishedListings } from "@/lib/catalogue"
import { etb } from "@/lib/ee-data"

export const metadata: Metadata = {
  title: "EthioEstate mobile app — tenant screens",
  description: "Lease, rent payments, messages and market intelligence in the tenant portal.",
}

export default async function TenantMobilePage() {
  const listings = await listPublishedListings()
  const withArea = listings.filter((listing) => listing.area > 0 && listing.price > 0)
  const avgPerSqm =
    withArea.length > 0
      ? Math.round(withArea.reduce((sum, listing) => sum + listing.price / listing.area, 0) / withArea.length)
      : 0
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8">
        <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-golddeep">Mobile app · Tenant</p>
        <h1 className="mt-2 font-display text-[28px] font-extrabold leading-tight sm:text-[34px]">Tenant portal on mobile</h1>
        <p className="mt-2 max-w-2xl text-[13.5px] leading-6 text-muted">
          The tenant portal uses the same backend as the website. Open your lease, payments, messages and market
          intelligence from any device.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Link className="rounded-2xl border border-line bg-card p-4 shadow-card transition hover:border-primary/40" href="/tenant/lease">
            <FileText className="h-5 w-5 text-primary" />
            <p className="mt-2 text-[13.5px] font-bold">Lease</p>
            <p className="text-[12px] text-muted">Dates, rent and documents</p>
          </Link>
          <Link className="rounded-2xl border border-line bg-card p-4 shadow-card transition hover:border-primary/40" href="/tenant/payments">
            <Wallet className="h-5 w-4 text-primary" />
            <p className="mt-2 text-[13.5px] font-bold">Rent payments</p>
            <p className="text-[12px] text-muted">Schedule and receipts</p>
          </Link>
          <Link className="rounded-2xl border border-line bg-card p-4 shadow-card transition hover:border-primary/40" href="/messages">
            <ArrowRight className="h-5 w-5 text-primary" />
            <p className="mt-2 text-[13.5px] font-bold">Messages</p>
            <p className="text-[12px] text-muted">Masked chat and calls</p>
          </Link>
          <Link className="rounded-2xl border border-line bg-card p-4 shadow-card transition hover:border-primary/40" href="/tenant/market-intelligence">
            <TrendingUp className="h-5 w-5 text-primary" />
            <p className="mt-2 text-[13.5px] font-bold">Market intelligence</p>
            <p className="text-[12px] text-muted">Valuation and rental yield</p>
          </Link>
        </div>

        <div className="mt-6 rounded-2xl border border-line bg-card p-5 shadow-card">
          <p className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.14em] text-muted">
            <Building2 className="h-4 w-4" /> Live market snapshot
          </p>
          <p className="mt-2 text-[13px] text-muted">Based on {withArea.length} published listings with a price and floor area.</p>
          <p className="mt-1 font-display text-[24px] font-extrabold text-primary">
            {avgPerSqm > 0 ? `${etb(avgPerSqm)} / m²` : "No data yet"}
          </p>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
