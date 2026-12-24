import type { Metadata } from "next"
import { ProjectUnits } from "@/components/ee/project/project-units"
import { projects } from "@/lib/ee-data"

type Params = Promise<{ slug: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params
  const project = projects.find((item) => item.slug === slug) ?? projects[0]
  return {
    title: `Units & Inventory — ${project.name} | EthioEstate`,
    description: `Browse available units, floor inventory and installment plans at ${project.name}.`,
  }
}

export default async function ProjectUnitsPage({ params }: { params: Params }) {
  const { slug } = await params
  const project = projects.find((item) => item.slug === slug) ?? projects[0]

  return <ProjectUnits slug={project.slug} />
}
