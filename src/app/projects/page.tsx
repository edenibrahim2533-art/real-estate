import type { Metadata } from "next"
import { ProjectsIndex } from "@/components/ee/projects-index"
import { listProjectCards } from "@/lib/project-pages"
import { requireListingAccess } from "@/lib/public-access"

export const metadata: Metadata = {
  title: "Off-plan projects & new developments in Ethiopia | EthioEstate",
  description:
    "Explore verified off-plan developments across Addis Ababa with flexible payment plans, construction tracking and registered developers.",
}

export default async function ProjectsPage() {
  await requireListingAccess("/projects")
  const projects = await listProjectCards()
  return <ProjectsIndex projects={projects} />
}
