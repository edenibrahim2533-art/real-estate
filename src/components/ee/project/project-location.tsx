import Link from "next/link"
import { ArrowRight, Hammer, MapPin } from "lucide-react"
import { Card } from "@/components/ee/ui"
import type { Project } from "@/lib/ee-data"

export function ProjectLocation({ project }: { project: Project }) {
  return (
    <div className="grid gap-5">
      <Card className="flex flex-col justify-between gap-4 bg-gradient-to-r from-deep to-forest p-6 text-cream lg:flex-row lg:items-center">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-gold">
            <MapPin className="h-3.5 w-3.5" /> Site &amp; showroom
          </p>
          <h2 className="mt-1.5 font-display text-[22px] font-extrabold">Visit the {project.name} sales gallery</h2>
          <p className="mt-1.5 text-[13px] text-cream/75">
            {project.location} · Open Monday to Saturday, 9:00 AM – 6:00 PM. Bring your ID for a guided tour of the show unit.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link className="inline-flex h-11 items-center gap-2 rounded-xl bg-gold px-4 text-[13px] font-bold text-deep" href="/search">
            Explore Nearby <ArrowRight className="h-4 w-4" />
          </Link>
          <Link className="inline-flex h-11 items-center gap-2 rounded-xl border border-cream/40 px-4 text-[13px] font-bold text-cream hover:bg-cream/10" href="/messages">
            <Hammer className="h-4 w-4" /> Book a Site Visit
          </Link>
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="font-display text-[15px] font-bold text-foreground">Neighborhood highlights</h2>
        <ul className="mt-3 grid gap-2.5 text-[13px] text-foreground/80 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Location", project.location],
            ["Access", "Main asphalt road"],
            ["Nearby", "Schools, malls & clinics"],
            ["Showroom", "Open Mon – Sat"],
          ].map(([label, value]) => (
            <li className="rounded-xl border border-line bg-surface/60 px-3 py-2.5" key={label}>
              <p className="text-[11px] text-muted">{label}</p>
              <p className="font-display text-[13.5px] font-bold text-foreground">{value}</p>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}
