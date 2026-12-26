import { notFound } from "next/navigation"
import { LiveProjectDeveloper } from "@/components/ee/project/live-project"
import { loadProjectPage } from "@/lib/project-pages"

type Params = Promise<{ slug: string }>

export default async function ProjectDeveloperPage({ params }: { params: Params }) {
  const { slug } = await params
  const data = await loadProjectPage(slug)
  if (!data) notFound()

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-display text-[26px] font-extrabold text-foreground">Developer</h1>
        <p className="mt-1 max-w-2xl text-[13px] leading-6 text-muted">
          The registered developer behind {data.project.name}.
        </p>
      </div>
      <LiveProjectDeveloper data={data} />
    </div>
  )
}
