import Link from "next/link"
import { ArrowRight, Building2, Sparkles } from "lucide-react"
import { Card, Panel } from "@/components/ee/ui"
import type { Project } from "@/lib/ee-data"
import { amenities } from "./project-data"

export function ProjectOverview({ project, slug }: { project: Project; slug: string }) {
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <Panel className="lg:col-span-2" title="Project Overview" icon={<Building2 className="h-4 w-4 text-primary" />}>
        <p className="text-[13px] leading-7 text-foreground/80">{project.description}</p>
        <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[
            ["Project Type", "Residential"],
            ["Total Units", `${project.units} Units`],
            ["Unit Size", "65 – 220 m²"],
            ["Price per m²", "From ETB 185,000"],
            ["Completion", "Q2 2028"],
            ["Sales Type", "Off-Plan"],
          ].map(([label, value]) => (
            <div className="rounded-xl border border-line bg-surface/60 px-3 py-2.5" key={label}>
              <dt className="text-[11px] text-muted">{label}</dt>
              <dd className="font-display text-[13.5px] font-bold text-foreground">{value}</dd>
            </div>
          ))}
        </dl>
      </Panel>

      <Panel title="Key Amenities" icon={<Sparkles className="h-4 w-4 text-primary" />}>
        <ul className="grid gap-2.5 text-[12.5px] font-medium text-foreground/85 sm:grid-cols-2 lg:grid-cols-1">
          {amenities.map(({ icon: Icon, label }) => (
            <li className="inline-flex items-center gap-2" key={label}>
              <Icon className="h-4 w-4 text-golddeep" /> {label}
            </li>
          ))}
        </ul>
      </Panel>

      <Card className="flex flex-col justify-between gap-4 bg-gradient-to-r from-deep to-forest p-6 text-cream lg:col-span-3 lg:flex-row lg:items-center">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-gold">Next steps</p>
          <h2 className="mt-1.5 font-display text-[22px] font-extrabold">Browse available units or follow construction progress</h2>
          <p className="mt-1.5 text-[13px] text-cream/75">
            Explore floor-by-floor inventory, check payment plans, and track the build milestone by milestone.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link className="inline-flex h-11 items-center gap-2 rounded-xl bg-gold px-4 text-[13px] font-bold text-deep" href={`/projects/${slug}/units`}>
            View Units <ArrowRight className="h-4 w-4" />
          </Link>
          <Link className="inline-flex h-11 items-center gap-2 rounded-xl border border-cream/40 px-4 text-[13px] font-bold text-cream hover:bg-cream/10" href={`/projects/${slug}/progress`}>
            Construction Progress
          </Link>
        </div>
      </Card>
    </div>
  )
}
