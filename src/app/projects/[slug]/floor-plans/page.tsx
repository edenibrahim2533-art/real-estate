import type { Metadata } from "next"
import { ProjectFloorPlans } from "@/components/ee/project/project-floor-plans"
import { projects } from "@/lib/ee-data"

type Params = Promise<{ slug: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params
  const project = projects.find((item) => item.slug === slug) ?? projects[0]
  return {
    title: `Floor Plans — ${project.name} | EthioEstate`,
    description: `Sample floor plans and unit layouts for ${project.name}.`,
  }
}

export default async function ProjectFloorPlansPage({ params }: { params: Params }) {
  const { slug } = await params
  const project = projects.find((item) => item.slug === slug) ?? projects[0]

  return <ProjectFloorPlans slug={project.slug} />
}
