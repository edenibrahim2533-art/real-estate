import { HomeLanding } from "@/components/ee/home-landing"
import { PublicLanding } from "@/components/ee/public-landing"
import { getSessionUser } from "@/lib/auth"
import { listPublishedListings } from "@/lib/catalogue"
import { listProjectCards } from "@/lib/project-pages"
import { listPublicAgents } from "@/lib/directory-store"

export const dynamic = "force-dynamic"

export default async function HomePage() {
  const user = await getSessionUser()
  // Login-first: visitors who are not signed in see the promotional landing page only.
  // No listing, project or agent record is loaded or sent to the browser.
  if (!user) return <PublicLanding />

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
