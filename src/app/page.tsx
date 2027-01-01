import { HomeLanding } from "@/components/ee/home-landing"
import { listPublishedListings } from "@/lib/catalogue"
import { listProjectCards } from "@/lib/project-pages"
import { listPublicAgents } from "@/lib/directory-store"

export default async function HomePage() {
  const [listings, projects, agents] = await Promise.all([
    listPublishedListings(),
    listProjectCards(),
    listPublicAgents(),
  ])
  return (
    <HomeLanding
      agents={agents.slice(0, 3)}
      listings={listings}
      projects={projects}
      stats={{
        properties: listings.length,
        agents: agents.length,
        projects: projects.length,
      }}
    />
  )
}
