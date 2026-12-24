import type { ReactNode } from "react"
import Link from "next/link"
import { ChevronRight } from "lucide-react"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { ProjectHero } from "@/components/ee/project/project-hero"
import { ProjectTabs } from "@/components/ee/project/project-tabs"
import { projects } from "@/lib/ee-data"

type Params = Promise<{ slug: string }>

export default async function ProjectLayout({
  children,
  params,
}: {
  children: ReactNode
  params: Params
}) {
  const { slug } = await params
  const project = projects.find((item) => item.slug === slug) ?? projects[0]

  return (
    <>
      <SiteHeader />
      <nav aria-label="Breadcrumb" className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-1.5 px-4 py-3 text-[12px] text-muted sm:px-6 lg:px-8">
        <Link className="hover:text-primary" href="/">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link className="hover:text-primary" href="/projects">Off-Plan Developments</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-foreground">{project.name}</span>
      </nav>
      <ProjectHero project={project} slug={project.slug} />
      <ProjectTabs slug={project.slug} />
      <main className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      <SiteFooter />
    </>
  )
}
