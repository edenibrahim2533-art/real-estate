import type { Metadata } from "next"
import { ProjectProgress } from "@/components/ee/project/project-progress"
import { projects } from "@/lib/ee-data"

type Params = Promise<{ slug: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params
  const project = projects.find((item) => item.slug === slug) ?? projects[0]
  return {
    title: `Construction Progress — ${project.name} | EthioEstate`,
    description: `Follow construction milestones and completion progress at ${project.name}.`,
  }
}

export default async function ProjectProgressPage({ params }: { params: Params }) {
  const { slug } = await params
  const project = projects.find((item) => item.slug === slug) ?? projects[0]

  return <ProjectProgress project={project} />
}
