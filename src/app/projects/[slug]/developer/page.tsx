import type { Metadata } from "next"
import { ProjectDeveloper } from "@/components/ee/project/project-developer"
import { projects } from "@/lib/ee-data"

type Params = Promise<{ slug: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params
  const project = projects.find((item) => item.slug === slug) ?? projects[0]
  return {
    title: `Developer — ${project.name} | EthioEstate`,
    description: `${project.developer} verification and developer profile for ${project.name}.`,
  }
}

export default async function ProjectDeveloperPage({ params }: { params: Params }) {
  const { slug } = await params
  const project = projects.find((item) => item.slug === slug) ?? projects[0]

  return <ProjectDeveloper project={project} />
}
