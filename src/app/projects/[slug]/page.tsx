import type { Metadata } from "next"
import { ProjectOverview } from "@/components/ee/project/project-overview"
import { etb, projects } from "@/lib/ee-data"

type Params = Promise<{ slug: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params
  const project = projects.find((item) => item.slug === slug) ?? projects[0]
  return {
    title: `${project.name} — Off-plan from ${etb(project.priceFrom)} | EthioEstate`,
    description: project.description,
  }
}

export default async function ProjectOverviewPage({ params }: { params: Params }) {
  const { slug } = await params
  const project = projects.find((item) => item.slug === slug) ?? projects[0]

  return <ProjectOverview project={project} slug={project.slug} />
}
