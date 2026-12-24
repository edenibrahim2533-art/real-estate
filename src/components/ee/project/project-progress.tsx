import { Check, CircleDot } from "lucide-react"
import { Panel, Progress } from "@/components/ee/ui"
import type { Project } from "@/lib/ee-data"
import { cn } from "@/lib/utils"
import { milestones } from "./project-data"

export function ProjectProgress({ project }: { project: Project }) {
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <Panel
        className="lg:col-span-2"
        title="Construction Progress"
        action={<span className="text-[11.5px] text-muted">Updated: Dec 20, 2026</span>}
      >
        <div className="flex items-end gap-3">
          <p className="font-display text-[40px] font-extrabold leading-none text-primary">{project.progress}%</p>
          <p className="pb-1 text-[12.5px] text-muted">Overall Progress</p>
        </div>
        <Progress className="mt-3" value={project.progress} />
        <ol className="mt-5 grid grid-cols-5 gap-2 text-center">
          {milestones.map((milestone) => (
            <li key={milestone.label}>
              <span
                className={cn(
                  "mx-auto grid h-7 w-7 place-items-center rounded-full text-[11px] font-bold",
                  milestone.active ? "bg-gold text-deep" : milestone.done ? "bg-ok text-white" : "bg-surface text-muted ring-1 ring-line"
                )}
              >
                {milestone.done && !milestone.active ? <Check className="h-3.5 w-3.5" /> : <CircleDot className="h-3.5 w-3.5" />}
              </span>
              <p className="mt-1.5 text-[10.5px] font-semibold leading-4 text-foreground/80">{milestone.label}</p>
              <p className="text-[10.5px] text-muted">{milestone.value}</p>
            </li>
          ))}
        </ol>
        <div className="relative mt-5 overflow-hidden rounded-xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt="Construction site progress" className="h-56 w-full object-cover" src="/images/apartment.png" />
          <span className="absolute bottom-3 left-3 rounded-lg bg-forest/80 px-2.5 py-1 text-[11px] font-semibold text-cream">
            Structure works · 60% complete
          </span>
        </div>
      </Panel>

      <Panel title="Current Stage" icon={<CircleDot className="h-4 w-4 text-primary" />}>
        <p className="text-[13px] leading-7 text-foreground/80">
          Structure works are underway across all towers. Finishing works are scheduled to begin after structural topping-out.
        </p>
        <dl className="mt-4 space-y-3 text-[12.5px]">
          {[
            ["Active phase", "Structure · 60%"],
            ["Next milestone", "Finishing"],
            ["Handover target", "Q2 2028"],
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
