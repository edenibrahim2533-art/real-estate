import type { Metadata } from "next"
import { ProjectsIndex } from "@/components/ee/projects-index"

export const metadata: Metadata = {
  title: "Off-plan projects & new developments in Ethiopia | EthioEstate",
  description:
    "Explore verified off-plan developments across Addis Ababa with flexible payment plans, construction tracking and registered developers.",
}

export default function ProjectsPage() {
  return <ProjectsIndex />
}
