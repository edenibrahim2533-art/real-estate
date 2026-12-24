import Link from "next/link"
import {
  ArrowRight,
  Box,
  Building2,
  Grid2X2,
  Layers,
  MapPin,
  Play,
  Trees,
} from "lucide-react"
import type { Project } from "@/lib/ee-data"

export function ProjectHero({ project, slug }: { project: Project; slug: string }) {
  return (
    <section className="relative overflow-hidden text-cream">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img alt={`${project.name} architectural render`} className="absolute inset-0 h-full w-full object-cover" src={project.image} />
      <div className="absolute inset-0 bg-gradient-to-r from-forest via-forest/85 to-forest/10" />
      <div className="relative mx-auto grid max-w-[1400px] gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_290px] lg:px-8 lg:py-14">
        <div>
          <span className="inline-flex rounded-full bg-gold px-3 py-1 text-[11.5px] font-extrabold text-deep">{project.status}</span>
          <h1 className="mt-4 max-w-xl font-display text-[42px] font-extrabold leading-[1.03] sm:text-[54px]">{project.name}</h1>
          <p className="mt-3 flex items-center gap-1.5 text-[13.5px] font-semibold text-gold">
            <MapPin className="h-4 w-4" /> {project.location}
          </p>
          <p className="mt-3 max-w-lg text-[14px] leading-7 text-cream/80">{project.description}</p>

          <ul className="mt-7 flex flex-wrap gap-x-8 gap-y-4">
            {[
              { icon: Building2, value: `${project.towers} Towers` },
              { icon: Layers, value: `${project.floors} Floors` },
              { icon: Grid2X2, value: `${project.units} Units` },
              { icon: Trees, value: "Green Area" },
            ].map(({ icon: Icon, value }) => (
              <li className="flex items-center gap-2 text-[13px] font-semibold" key={value}>
                <Icon className="h-5 w-5 text-gold" /> {value}
              </li>
            ))}
          </ul>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link className="inline-flex h-12 items-center gap-2 rounded-xl bg-gold px-5 text-[13.5px] font-extrabold text-deep transition hover:bg-[#e2b053]" href={`/projects/${slug}/units`}>
              Reserve a Unit <ArrowRight className="h-4 w-4" />
            </Link>
            <Link className="inline-flex h-12 items-center gap-2 rounded-xl border border-cream/40 px-5 text-[13.5px] font-bold text-cream transition hover:bg-cream/10" href={`/projects/${slug}/progress`}>
              <Play className="h-4 w-4" /> 3D Tour / 360°
            </Link>
          </div>
        </div>

        <div className="hidden flex-col gap-3 lg:flex">
          {[
            { icon: Play, label: "360° Virtual Tour", image: project.image },
            { icon: Box, label: "3D Walkthrough", image: "/images/interior.png" },
            { icon: Grid2X2, label: "Gallery (24)", image: "/images/townhouse.png" },
          ].map(({ icon: Icon, label, image }) => (
            <Link className="relative h-[104px] overflow-hidden rounded-xl border border-cream/20" href={`/projects/${slug}/progress`} key={label}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt="" className="h-full w-full object-cover" src={image} />
              <div className="absolute inset-0 bg-forest/45" />
              <span className="absolute inset-0 grid place-items-center text-[12.5px] font-bold">
                <span className="inline-flex items-center gap-2 rounded-lg bg-black/45 px-3 py-1.5 backdrop-blur">
                  <Icon className="h-4 w-4" /> {label}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
