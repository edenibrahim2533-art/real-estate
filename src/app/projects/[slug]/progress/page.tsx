import { notFound } from "next/navigation"
import { InstallmentCalculator } from "@/components/ee/project/installment-calculator"
import { LiveProjectProgress } from "@/components/ee/project/live-project"
import { loadProjectPage } from "@/lib/project-pages"

type Params = Promise<{ slug: string }>

export default async function ProjectProgressPage({ params }: { params: Params }) {
  const { slug } = await params
  const data = await loadProjectPage(slug)
  if (!data) notFound()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-[26px] font-extrabold text-foreground">Construction progress</h1>
        <p className="mt-1 max-w-2xl text-[13px] leading-6 text-muted">
          Milestone-by-milestone tracking for {data.project.name}, published by {data.developer.agency || data.developer.name} and recorded in the audit log.
        </p>
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <LiveProjectProgress milestones={data.milestones} progress={data.progress} />
        <InstallmentCalculator priceFromEtb={data.project.priceFromEtb} />
      </div>
    </div>
  )
}
