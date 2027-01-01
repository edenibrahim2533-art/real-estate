import type { Metadata } from "next"
import type { ReactNode } from "react"
import { notFound } from "next/navigation"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { ProjectTabs } from "@/components/ee/project/project-tabs"
import { LiveProjectHero } from "@/components/ee/project/live-project"
import { ProjectBreadcrumb } from "@/components/ee/project/project-breadcrumb"
import { formatETB } from "@/lib/format"
import { loadProjectPage } from "@/lib/project-pages"
import { getSessionUser } from "@/lib/auth"
import { requireListingAccess } from "@/lib/public-access"

type Params = Promise<{ slug: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params
  if (!(await getSessionUser())) return { title: "Off-plan project | EthioEstate" }
  const data = await loadProjectPage(slug)
  if (!data) return { title: "Project not found | EthioEstate" }
  return {
    title: `${data.project.name} — Off-plan from ${formatETB(data.project.priceFromEtb)} | EthioEstate`,
    description: data.project.description.slice(0, 180),
  }
}

export default async function ProjectLayout({ children, params }: { children: ReactNode; params: Params }) {
  const { slug } = await params
  await requireListingAccess(`/projects/${slug}`)
  const data = await loadProjectPage(slug)
  if (!data) notFound()

  const canonicalSlug = data.project.slug ?? data.project.id

  return (
    <>
      <SiteHeader />
      <ProjectBreadcrumb name={data.project.name} />
      <LiveProjectHero data={data} />
      <ProjectTabs slug={canonicalSlug} />
      <main className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      <SiteFooter />
    </>
  )
}
