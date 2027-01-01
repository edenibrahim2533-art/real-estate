import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { DeveloperProfileView } from "@/components/ee/profiles/developer-profile-view"
import { getPublicDeveloper } from "@/lib/directory-store"
import { listProjectCards } from "@/lib/project-pages"
import { listUnits, listProjectMilestones } from "@/lib/data-store"
import { projectProgressPercent } from "@/lib/project-math"
import { getSessionUser } from "@/lib/auth"
import { requireListingAccess } from "@/lib/public-access"

export const dynamic = "force-dynamic"

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  if (!(await getSessionUser())) return { title: "Developer | EthioEstate" }
  const developer = await getPublicDeveloper(slug)
  if (!developer) return { title: "Developer | EthioEstate" }
  return {
    title: `${developer.name} | Developer profile | EthioEstate`,
    description: `${developer.name} on EthioEstate. ${developer.projects.length} off-plan projects.`,
  }
}

export default async function DeveloperProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  await requireListingAccess(`/developers/${slug}`)
  const developer = await getPublicDeveloper(slug)
  if (!developer) notFound()

  const cards = (await listProjectCards()).filter((card) => developer.projects.some((p) => p.id === card.id))
  const details = await Promise.all(
    developer.projects.map(async (project) => {
      const [units, milestones] = await Promise.all([listUnits(project.id), listProjectMilestones(project.id)])
      return {
        id: project.id,
        slug: project.slug ?? project.id,
        name: project.name,
        status: project.status,
        units: units.length,
        available: units.filter((unit) => unit.status === "available").length,
        progress: projectProgressPercent(milestones),
        card: cards.find((card) => card.id === project.id) ?? null,
      }
    })
  )

  return (
    <>
      <SiteHeader />
      <DeveloperProfileView developer={developer} projects={details} />
      <SiteFooter />
    </>
  )
}
