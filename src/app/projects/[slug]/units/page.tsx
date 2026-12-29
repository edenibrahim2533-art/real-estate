import { notFound } from "next/navigation"
import { LiveProjectUnits } from "@/components/ee/project/live-project"
import { ProjectSubpageHead } from "@/components/ee/project/project-subpage-head"
import { loadProjectPage } from "@/lib/project-pages"

type Params = Promise<{ slug: string }>

export default async function ProjectUnitsPage({ params }: { params: Params }) {
  const { slug } = await params
  const data = await loadProjectPage(slug)
  if (!data) notFound()

  return (
    <div className="space-y-4">
      <ProjectSubpageHead kind="units" name={data.project.name} />
      <LiveProjectUnits priceFromEtb={data.project.priceFromEtb} projectId={data.project.id} units={data.units} />
    </div>
  )
}
