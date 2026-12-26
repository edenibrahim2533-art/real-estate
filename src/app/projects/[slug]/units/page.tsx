import { notFound } from "next/navigation"
import { LiveProjectUnits } from "@/components/ee/project/live-project"
import { loadProjectPage } from "@/lib/project-pages"

type Params = Promise<{ slug: string }>

export default async function ProjectUnitsPage({ params }: { params: Params }) {
  const { slug } = await params
  const data = await loadProjectPage(slug)
  if (!data) notFound()

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-display text-[26px] font-extrabold text-foreground">Units & inventory</h1>
        <p className="mt-1 max-w-2xl text-[13px] leading-6 text-muted">
          Live availability for {data.project.name}. Hold a unit for 72 hours while you decide — the hold expires automatically.
        </p>
      </div>
      <LiveProjectUnits priceFromEtb={data.project.priceFromEtb} projectId={data.project.id} units={data.units} />
    </div>
  )
}
