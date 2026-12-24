import type { Metadata } from "next"
import { ProjectLocation } from "@/components/ee/project/project-location"
import { projects } from "@/lib/ee-data"

type Params = Promise<{ slug: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params
  const project = projects.find((item) => item.slug === slug) ?? projects[0]
  return {
    title: `Location — ${project.name} | EthioEstate`,
    description: `Site location, showroom hours and neighborhood highlights for ${project.name}.`,
  }
}

export default async function ProjectLocationPage({ params }: { params: Params }) {
  const { slug } = await params
  const project = projects.find((item) => item.slug === slug) ?? projects[0]

  return <ProjectLocation project={project} />
}
