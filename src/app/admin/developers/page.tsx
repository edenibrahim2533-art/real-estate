import type { Metadata } from "next"
import Link from "next/link"
import { Briefcase, Building2, Check } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Metric, Panel, Pill, Progress } from "@/components/ee/ui"
import { adminDevelopers } from "@/lib/admin-data"
import { projects } from "@/lib/ee-data"

export const metadata: Metadata = {
  title: "Developers & Projects | EthioEstate Administration",
  description: "Verify developers, review permits and monitor off-plan project delivery.",
}

export default function AdminDevelopersPage() {
  return (
    <PortalShell portal="admin">
      <PageHeader
        description="Registered developers and their off-plan projects. Permit verification and delivery progress are tracked here before projects appear publicly."
        portal="admin"
        title="Developers & Projects"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={<Briefcase className="h-5 w-5" />} label="Developers" value="14" />
        <Metric icon={<Building2 className="h-5 w-5" />} label="Off-plan projects" tone="gold" value={projects.length} />
        <Metric label="Units under development" tone="green" value="580" />
        <Metric label="Awaiting permit check" tone="gold" value={adminDevelopers.filter((d) => !d.verified).length} />
      </div>

      <Panel className="mt-5" bodyClassName="p-0" title={`Developers (${adminDevelopers.length})`}>
        <ul className="divide-y divide-line">
          {adminDevelopers.map((developer) => (
            <li className="flex flex-wrap items-center gap-4 p-4" key={developer.slug}>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-goldsoft text-golddeep">
                <Briefcase className="h-5 w-5" />
              </span>
              <div className="min-w-[190px] flex-1">
                <p className="text-[13px] font-bold">{developer.name}</p>
                <p className="text-[11.5px] text-muted">{developer.city} · {developer.projects} projects · {developer.units} units</p>
                <p className="text-[11.5px] text-muted">{developer.delivered} units delivered</p>
              </div>
              <Pill tone={developer.verified ? "green" : "gold"}>{developer.verified ? "Verified" : "Unverified"}</Pill>
              <Pill tone={developer.status === "Active" ? "green" : developer.status === "Completed" ? "blue" : "gold"}>{developer.status}</Pill>
              <Link className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-[12px] font-semibold hover:border-primary/40" href="/projects">
                View projects
              </Link>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel className="mt-5" bodyClassName="p-0" title="Off-Plan Projects Being Tracked">
        <ul className="divide-y divide-line">
          {projects.map((project) => (
            <li className="flex flex-wrap items-center gap-4 p-4" key={project.slug}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt={project.name} className="h-14 w-20 rounded-xl object-cover" src={project.image} />
              <div className="min-w-[200px] flex-1">
                <p className="text-[13px] font-bold">{project.name}</p>
                <p className="text-[11.5px] text-muted">{project.developer} · {project.location}</p>
                <p className="text-[11.5px] text-muted">{project.units} units · {project.status}</p>
              </div>
              <div className="w-full max-w-[160px]">
                <p className="flex items-center justify-between text-[10.5px] text-muted">
                  <span>Progress</span><span>{project.progress}%</span>
                </p>
                <Progress className="mt-1" value={project.progress} />
              </div>
              <Pill tone="green" icon={<Check className="h-3 w-3" />}>Permit on file</Pill>
              <Link className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-[12px] font-semibold hover:border-primary/40" href={`/projects/${project.slug}`}>
                Open project
              </Link>
            </li>
          ))}
        </ul>
      </Panel>
    </PortalShell>
  )
}
