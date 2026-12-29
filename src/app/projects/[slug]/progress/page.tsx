import { notFound } from "next/navigation"
import { InstallmentCalculator } from "@/components/ee/project/installment-calculator"
import { LiveProjectProgress } from "@/components/ee/project/live-project"
import { ProjectSubpageHead } from "@/components/ee/project/project-subpage-head"
import { loadProjectPage } from "@/lib/project-pages"

type Params = Promise<{ slug: string }>

export default async function ProjectProgressPage({ params }: { params: Params }) {
  const { slug } = await params
  const data = await loadProjectPage(slug)
  if (!data) notFound()

  return (
    <div className="space-y-6">
      <ProjectSubpageHead kind="progress" name={data.project.name} publisher={data.developer.agency || data.developer.name} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <LiveProjectProgress milestones={data.milestones} progress={data.progress} />
        <InstallmentCalculator priceFromEtb={data.project.priceFromEtb} />
      </div>
    </div>
  )
}
