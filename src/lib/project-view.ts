import type { DeveloperProject, ProjectMilestone, Unit } from "@/lib/data-store"

export interface ProjectCard {
  id: string
  slug: string
  name: string
  locationLabel: string
  status: DeveloperProject["status"]
  priceFromEtb: number
  completionDate: string
  totalUnits: number
  unitsAvailable: number
  progress: number
  image: string | null
  developerName: string
  bedroomsLabel: string
  areaLabel: string
}

export interface ProjectPageData {
  project: DeveloperProject
  units: Unit[]
  milestones: ProjectMilestone[]
  progress: number
  developer: { id: string; name: string; agency: string | null; verified: boolean; kycStatus: string }
  locationLabel: string
  bedroomsLabel: string
  areaLabel: string
  statusLabel: string
  projectCount: number
}

export const PROJECT_STATUS_LABELS: Record<DeveloperProject["status"], string> = {
  "pre-construction": "Pre-construction",
  "under-construction": "Under construction",
  completed: "Completed",
}

export const UNIT_STATUS_LABELS: Record<Unit["status"], string> = {
  available: "Available",
  held: "On hold",
  reserved: "Reserved",
  sold: "Sold",
}

export function formatLocation(location: { city?: string; subcity?: string; neighborhood?: string }): string {
  return [location.neighborhood, location.subcity, location.city].filter(Boolean).join(", ")
}
