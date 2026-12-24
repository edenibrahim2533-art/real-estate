import Link from "next/link"
import { ArrowRight, Bath, BedDouble, Car, FileText, Ruler, Trees } from "lucide-react"
import { Panel } from "@/components/ee/ui"

export function ProjectFloorPlans({ slug }: { slug: string }) {
  return (
    <div className="grid gap-5">
      <Panel title="Sample Floor Plan — 2 Bedroom (118 m²)" icon={<Ruler className="h-4 w-4 text-primary" />}>
        <div className="grid gap-5 sm:grid-cols-[1.5fr_1fr]">
          <div className="rounded-xl border border-line bg-surface p-3">
            <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-semibold">
              <div className="rounded-lg bg-brandsoft p-5 text-primary">Bedroom 1<br />15.0 m²</div>
              <div className="rounded-lg bg-brandsoft p-5 text-primary">Bedroom 2<br />13.2 m²</div>
              <div className="rounded-lg bg-goldsoft p-5 text-golddeep">Balcony<br />7.0 m²</div>
              <div className="col-span-2 row-span-2 rounded-lg bg-white p-8 text-foreground/80 shadow-card">Living &amp; Dining<br />28.6 m²</div>
              <div className="row-span-2 grid gap-2">
                <div className="rounded-lg bg-white p-4 text-foreground/80 shadow-card">Kitchen<br />9.4 m²</div>
                <div className="rounded-lg bg-white p-4 text-foreground/80 shadow-card">Bath<br />4.2 m²</div>
              </div>
              <div className="rounded-lg bg-white p-4 text-foreground/80 shadow-card">Bath<br />4.2 m²</div>
            </div>
          </div>
          <div>
            <ul className="space-y-2 text-[13px]">
              {[
                ["Total Area", "118 m²"],
                ["Price per m²", "ETB 185,000"],
                ["Total Price", "ETB 21,830,000"],
              ].map(([label, value]) => (
                <li className="flex justify-between border-b border-line pb-2" key={label}>
                  <span className="text-muted">{label}</span>
                  <span className="font-bold">{value}</span>
                </li>
              ))}
            </ul>
            <ul className="mt-3 grid grid-cols-2 gap-2 text-[12px] font-medium text-foreground/80">
              <li className="inline-flex items-center gap-1.5"><BedDouble className="h-4 w-4 text-muted" /> 2 Bedrooms</li>
              <li className="inline-flex items-center gap-1.5"><Bath className="h-4 w-4 text-muted" /> 2 Bathrooms</li>
              <li className="inline-flex items-center gap-1.5"><Trees className="h-4 w-4 text-muted" /> Balcony</li>
              <li className="inline-flex items-center gap-1.5"><Car className="h-4 w-4 text-muted" /> 1 Parking</li>
            </ul>
            <Link className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-line text-[12.5px] font-semibold hover:border-primary/40" href={`/projects/${slug}/units`}>
              <FileText className="h-4 w-4" /> Download Floor Plan (PDF)
            </Link>
          </div>
        </div>
      </Panel>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface/60 px-4 py-3.5">
        <p className="text-[13px] text-foreground/80">Looking for a different layout? Browse all available unit types and floors.</p>
        <Link className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream transition hover:bg-deep" href={`/projects/${slug}/units`}>
          View Units &amp; Inventory <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  )
}
