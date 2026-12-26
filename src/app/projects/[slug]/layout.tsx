import type { Metadata } from "next"
import type { ReactNode } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ChevronRight } from "lucide-react"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { ProjectTabs } from "@/components/ee/project/project-tabs"
import { LiveProjectHero } from "@/components/ee/project/live-project"
import { formatETB } from "@/lib/format"
import { loadProjectPage } from "@/lib/project-pages"

type Params = Promise<{ slug: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params
  const data = await loadProjectPage(slug)
  if (!data) return { title: "Project not found | EthioEstate" }
  return {
    title: `${data.project.name} — Off-plan from ${formatETB(data.project.priceFromEtb)} | EthioEstate`,
    description: data.project.description.slice(0, 180),
  }
}

export default async function ProjectLayout({ children, params }: { children: ReactNode; params: Params }) {
  const { slug } = await params
  const data = await loadProjectPage(slug)
  if (!data) notFound()

  const canonicalSlug = data.project.slug ?? data.project.id

  return (
    <>
      <SiteHeader />
      <nav aria-label="Breadcrumb" className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-1.5 px-4 py-3 text-[12px] text-muted sm:px-6 lg:px-8">
        <Link className="hover:text-primary" href="/">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link className="hover:text-primary" href="/projects">
          Off-Plan Developments
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-foreground">{data.project.name}</span>
      </nav>
      <LiveProjectHero data={data} />
      <ProjectTabs slug={canonicalSlug} />
      <main className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      <SiteFooter />
    </>
  )
}
