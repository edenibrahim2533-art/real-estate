import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { DeveloperProfileView } from "@/components/ee/profiles/developer-profile-view"
import { projects } from "@/lib/ee-data"
import { directoryDevelopers, findDeveloper } from "@/lib/directory-data"

export function generateStaticParams() {
  return directoryDevelopers.map((developer) => ({ slug: developer.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const developer = findDeveloper(slug)
  if (!developer) return { title: "Developer | EthioEstate" }
  return {
    title: `${developer.name} | Developer profile | EthioEstate`,
    description: developer.tagline,
  }
}

export default async function DeveloperProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const developer = findDeveloper(slug)
  if (!developer) notFound()

  const developerProjects = projects.filter((project) => developer.projectSlugs.includes(project.slug))

  return (
    <>
      <SiteHeader />
      <DeveloperProfileView developer={developer} developerProjects={developerProjects} />
      <SiteFooter />
    </>
  )
}
