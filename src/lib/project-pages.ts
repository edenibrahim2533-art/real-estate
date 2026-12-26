import {
  findUserById,
  getProject,
  listProjectMilestones,
  listProjects,
  listUnits,
} from "@/lib/data-store"
import { projectProgressPercent } from "@/lib/project-math"
import {
  PROJECT_STATUS_LABELS,
  formatLocation,
  type ProjectCard,
  type ProjectPageData,
} from "@/lib/project-view"

export { PROJECT_STATUS_LABELS, UNIT_STATUS_LABELS, formatLocation } from "@/lib/project-view"
export type { ProjectCard, ProjectPageData } from "@/lib/project-view"

function rangeLabel(values: number[], unit: string): string {
  const clean = values.filter((value) => Number.isFinite(value) && value > 0)
  if (clean.length === 0) return "—"
  const min = Math.min(...clean)
  const max = Math.max(...clean)
  const fmt = (value: number) => (Number.isInteger(value) ? value.toLocaleString("en-US") : value.toFixed(1))
  return min === max ? `${fmt(min)} ${unit}` : `${fmt(min)} – ${fmt(max)} ${unit}`
}

export async function listProjectCards(): Promise<ProjectCard[]> {
  const projects = await listProjects()
  const developerCache = new Map<string, string>()

  const cards: ProjectCard[] = []
  for (const project of projects) {
    const [units, milestones] = await Promise.all([listUnits(project.id), listProjectMilestones(project.id)])
    let developerName = developerCache.get(project.developerUserId)
    if (developerName === undefined) {
      const developer = await findUserById(project.developerUserId)
      developerName = developer ? developer.agency || developer.name : "Listed developer"
      developerCache.set(project.developerUserId, developerName)
    }
    const slug = project.slug ?? project.id
    cards.push({
      id: project.id,
      slug,
      name: project.name,
      locationLabel: formatLocation(project.location),
      status: project.status,
      priceFromEtb: project.priceFromEtb,
      completionDate: project.completionDate,
      totalUnits: project.totalUnits || units.length,
      unitsAvailable: project.unitsAvailable || units.filter((unit) => unit.status === "available").length,
      progress: projectProgressPercent(milestones),
      image: project.images[0] ?? null,
      developerName,
      bedroomsLabel: rangeLabel(units.map((unit) => unit.bedrooms), "beds"),
      areaLabel: rangeLabel(units.map((unit) => unit.areaSqm), "m²"),
    })
  }
  return cards
}

export async function loadProjectPage(slug: string): Promise<ProjectPageData | null> {
  const project = await getProject(slug)
  if (!project) return null

  const [units, milestones, developer] = await Promise.all([
    listUnits(project.id),
    listProjectMilestones(project.id),
    findUserById(project.developerUserId),
  ])

  let projectCount = 0
  if (developer) {
    const ownProjects = await listProjects({ developerUserId: developer.id })
    projectCount = ownProjects.length
  }

  return {
    project,
    units,
    milestones,
    progress: projectProgressPercent(milestones),
    developer: {
      id: project.developerUserId,
      name: developer?.name ?? "Listed developer",
      agency: developer?.agency ?? null,
      verified: Boolean(developer?.isVerified),
      kycStatus: developer?.kycStatus ?? "none",
    },
    locationLabel: formatLocation(project.location),
    bedroomsLabel: rangeLabel(units.map((unit) => unit.bedrooms), "beds"),
    areaLabel: rangeLabel(units.map((unit) => unit.areaSqm), "m²"),
    statusLabel: PROJECT_STATUS_LABELS[project.status] ?? project.status,
    projectCount,
  }
}
