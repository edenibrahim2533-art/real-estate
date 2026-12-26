import { notFound } from "next/navigation"
import { LiveProjectFloorPlans } from "@/components/ee/project/live-project"
import { loadProjectPage } from "@/lib/project-pages"

type Params = Promise<{ slug: string }>

export default async function ProjectFloorPlansPage({ params }: { params: Params }) {
  const { slug } = await params
  const data = await loadProjectPage(slug)
  if (!data) notFound()

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-display text-[26px] font-extrabold text-foreground">Unit types & floor plans</h1>
        <p className="mt-1 max-w-2xl text-[13px] leading-6 text-muted">
          Unit types published for {data.project.name}, grouped from live unit inventory with current size and price ranges.
        </p>
      </div>
      <LiveProjectFloorPlans units={data.units} />
    </div>
  )
}
