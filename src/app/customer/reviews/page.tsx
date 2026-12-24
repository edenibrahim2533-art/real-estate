import type { Metadata } from "next"
import { Star } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Metric, Panel, Pill } from "@/components/ee/ui"
import { customerReviews } from "@/lib/customer-data"

export const metadata: Metadata = {
  title: "Reviews & Ratings | EthioEstate Customer Portal",
  description: "Write and manage reviews for the homes, agents and agencies you have dealt with.",
}

export default function CustomerReviewsPage() {
  return (
    <PortalShell portal="customer">
      <PageHeader
        description="Reviews help other buyers and tenants choose confidently. Only verified viewings and transactions can be reviewed."
        portal="customer"
        title="Reviews & Ratings"
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <Metric icon={<Star className="h-5 w-5" />} label="Reviews written" tone="gold" value={customerReviews.length} />
        <Metric label="Average rating given" value="4.7 / 5" />
        <Metric label="Awaiting review" tone="green" value="1" />
      </div>

      <Panel className="mt-5" title="Pending Review">
        <div className="flex flex-wrap items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt="Luxury Apartment in Kazanchis" className="h-16 w-24 rounded-xl object-cover" src={customerReviews[0].image} />
          <div className="min-w-0 flex-1">
            <p className="font-display text-[15px] font-bold">Luxury Apartment · Kazanchis</p>
            <p className="text-[12px] text-muted">Viewed with Bereket T. on Dec 20, 2026</p>
          </div>
          <div className="flex gap-0.5 text-gold" aria-hidden="true">
            {Array.from({ length: 5 }).map((_, index) => (
              <Star className="h-5 w-5" key={index} />
            ))}
          </div>
          <button className="inline-flex h-10 items-center rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream" type="button">
            Write a review
          </button>
        </div>
      </Panel>

      <Panel className="mt-5" bodyClassName="p-0" title="My Reviews">
        <ul className="divide-y divide-line">
          {customerReviews.map((review) => (
            <li className="flex flex-wrap items-start gap-4 p-4" key={review.property}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt={review.property} className="h-16 w-24 rounded-xl object-cover" src={review.image} />
              <div className="min-w-[200px] flex-1">
                <p className="text-[13px] font-bold">{review.property}</p>
                <p className="flex items-center gap-1 text-gold" aria-label={`${review.rating} out of 5 stars`}>
                  {Array.from({ length: review.rating }).map((_, index) => (
                    <Star className="h-3.5 w-3.5 fill-gold" key={index} />
                  ))}
                  <span className="ml-1 text-[11px] font-bold text-foreground">{review.rating.toFixed(1)}</span>
                </p>
                <p className="mt-1 text-[12px] leading-5 text-muted">“{review.text}”</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <Pill tone="grey">{review.date}</Pill>
                <button className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-[12px] font-semibold hover:border-primary/40" type="button">
                  Edit
                </button>
              </div>
            </li>
          ))}
        </ul>
      </Panel>
    </PortalShell>
  )
}
