import type { Metadata } from "next"
import { Star } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Avatar, Metric, Panel, Pill, Progress } from "@/components/ee/ui"
import { IMG } from "@/lib/ee-data"

export const metadata: Metadata = {
  title: "Reviews & Ratings | EthioEstate Agency Workspace",
  description: "Client ratings and verified reviews for your agency and its agents.",
}

const ratings = [
  { stars: 5, pct: 75 },
  { stars: 4, pct: 18 },
  { stars: 3, pct: 5 },
  { stars: 2, pct: 1 },
  { stars: 1, pct: 1 },
]

const reviews = [
  { name: "Selam A.", avatar: IMG.avatarAgent, stars: 5, time: "2 days ago", text: "Professional and responsive team. They helped me find a great apartment in Bole. Highly recommended!", verified: true },
  { name: "Daniel B.", avatar: IMG.avatarCustomer, stars: 5, time: "1 week ago", text: "Clear pricing, honest advice and a smooth reservation process through the app.", verified: true },
  { name: "Meron G.", avatar: IMG.avatarOwner, stars: 4, time: "2 weeks ago", text: "Sold our villa in three weeks. Communication was good, though viewings took a little scheduling.", verified: true },
]

export default function AgencyReviewsPage() {
  return (
    <PortalShell portal="agency">
      <PageHeader
        description="Every review comes from a verified client after a completed viewing or transaction, so your rating reflects real service."
        portal="agency"
        title="Reviews & Ratings"
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <Metric icon={<Star className="h-5 w-5" />} label="Average rating" tone="gold" value="4.8 / 5" />
        <Metric label="Verified reviews" value="216" />
        <Metric label="Response rate" tone="green" value="98%" />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <Panel title="Rating Breakdown">
          <div className="flex items-center gap-5">
            <div className="shrink-0">
              <p className="font-display text-[34px] font-extrabold leading-none">4.8<span className="text-[14px] text-muted">/5</span></p>
              <p className="text-[11px] text-muted">(216 reviews)</p>
              <p className="mt-1 flex gap-0.5 text-gold">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star className="h-3.5 w-3.5 fill-gold" key={index} />
                ))}
              </p>
            </div>
            <ul className="flex-1 space-y-2">
              {ratings.map((rating) => (
                <li className="flex items-center gap-2 text-[11px]" key={rating.stars}>
                  <span className="w-10 text-muted">{rating.stars} ★</span>
                  <Progress className="h-1.5 flex-1" tone="#d6a441" value={rating.pct} />
                  <span className="w-8 text-right text-muted">{rating.pct}%</span>
                </li>
              ))}
            </ul>
          </div>
        </Panel>

        <Panel bodyClassName="p-0" title={`Recent Reviews (${reviews.length})`}>
          <ul className="divide-y divide-line">
            {reviews.map((review) => (
              <li className="p-4" key={review.name}>
                <div className="flex items-center gap-2">
                  <Avatar alt={review.name} size={32} src={review.avatar} ring={false} />
                  <p className="text-[12.5px] font-bold">{review.name}</p>
                  <span className="flex gap-0.5 text-gold" aria-label={`${review.stars} out of 5 stars`}>
                    {Array.from({ length: review.stars }).map((_, index) => (
                      <Star className="h-3 w-3 fill-gold" key={index} />
                    ))}
                  </span>
                  <span className="ml-auto text-[10.5px] text-muted">{review.time}</span>
                </div>
                <p className="mt-2 text-[12px] leading-5 text-foreground/80">{review.text}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {review.verified && <Pill tone="green">✓ Verified client</Pill>}
                  <button className="inline-flex h-8 items-center rounded-lg border border-line px-2.5 text-[11.5px] font-semibold" type="button">
                    Reply publicly
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </PortalShell>
  )
}
