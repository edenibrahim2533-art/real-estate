import { notFound } from "next/navigation"
import { LiveProjectLocation } from "@/components/ee/project/live-project"
import { ProjectSubpageHead } from "@/components/ee/project/project-subpage-head"
import { loadProjectPage } from "@/lib/project-pages"

type Params = Promise<{ slug: string }>

export default async function ProjectLocationPage({ params }: { params: Params }) {
  const { slug } = await params
  const data = await loadProjectPage(slug)
  if (!data) notFound()

  return (
    <div className="space-y-4">
      <ProjectSubpageHead kind="location" name={data.project.name} />
      <LiveProjectLocation location={data.project.location} name={data.project.name} />
    </div>
  )
}
