import { notFound } from "next/navigation"
import { LiveProjectLocation } from "@/components/ee/project/live-project"
import { loadProjectPage } from "@/lib/project-pages"

type Params = Promise<{ slug: string }>

export default async function ProjectLocationPage({ params }: { params: Params }) {
  const { slug } = await params
  const data = await loadProjectPage(slug)
  if (!data) notFound()

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-display text-[26px] font-extrabold text-foreground">Location</h1>
        <p className="mt-1 max-w-2xl text-[13px] leading-6 text-muted">
          Where {data.project.name} is being built, as registered by the developer.
        </p>
      </div>
      <LiveProjectLocation location={data.project.location} name={data.project.name} />
    </div>
  )
}
