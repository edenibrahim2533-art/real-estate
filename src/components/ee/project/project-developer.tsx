import Link from "next/link"
import { BadgeCheck, Building2, Check } from "lucide-react"
import { Panel } from "@/components/ee/ui"
import type { Project } from "@/lib/ee-data"
import { verification } from "./project-data"

export function ProjectDeveloper({ project }: { project: Project }) {
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <Panel className="lg:col-span-2" title="Developer & Verification" icon={<BadgeCheck className="h-4 w-4 text-primary" />}>
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-goldsoft text-golddeep">
            <Building2 className="h-6 w-6" />
          </span>
          <div>
            <p className="flex items-center gap-1.5 font-display text-[15px] font-bold">
              {project.developer} <BadgeCheck className="h-4 w-4 text-ok" />
            </p>
            <p className="text-[12px] text-muted">A registered Ethiopian real estate developer with 10+ years of experience.</p>
          </div>
        </div>
        <ul className="mt-4 grid gap-2 text-[12.5px] sm:grid-cols-2">
          {verification.map((item) => (
            <li className="flex items-center justify-between rounded-xl border border-line bg-surface/50 px-3 py-2.5" key={item}>
              <span className="flex items-center gap-2 text-foreground/85">
                <Check className="h-4 w-4 text-ok" /> {item}
              </span>
              <span className="font-bold text-ok">Verified</span>
            </li>
          ))}
        </ul>
        <Link className="mt-4 inline-flex h-10 items-center justify-center rounded-xl border border-line px-5 text-[12.5px] font-semibold hover:border-primary/40" href="/projects">
          View Developer Profile
        </Link>
      </Panel>

      <Panel title="About the Developer" icon={<Building2 className="h-4 w-4 text-primary" />}>
        <p className="text-[13px] leading-7 text-foreground/80">
          {project.developer} delivers residential developments across Addis Ababa, backed by verified permits and title documentation.
        </p>
        <dl className="mt-4 space-y-3 text-[12.5px]">
          {[
            ["Experience", "10+ years"],
            ["Active projects", "3 developments"],
            ["Verification", "Fully verified"],
          ].map(([label, value]) => (
            <div className="flex justify-between border-b border-line pb-2.5" key={label}>
              <dt className="text-muted">{label}</dt>
              <dd className="font-semibold text-foreground">{value}</dd>
            </div>
          ))}
        </dl>
      </Panel>
    </div>
  )
}
