import type { DeveloperProject } from "@/lib/data-store"

const PROJECT_STATUSES: DeveloperProject["status"][] = [
  "pre-construction",
  "under-construction",
  "completed",
]

export interface ProjectInput {
  name: string
  description: string
  location: { city: string; subcity: string; neighborhood: string }
  totalUnits: number
  priceFromEtb: number
  completionDate: string
  status: DeveloperProject["status"]
  images: string[]
}

type ParseResult = { ok: boolean; data?: ProjectInput; error?: string }

function isImageRef(value: unknown): value is string {
  if (typeof value !== "string") return false
  const trimmed = value.trim()
  if (!trimmed || trimmed.length > 500) return false
  return trimmed.startsWith("/") || /^https?:\/\//i.test(trimmed)
}

export function parseProjectInput(body: unknown): ParseResult {
  if (!body || typeof body !== "object") return { ok: false, error: "Invalid request body" }
  const input = body as Record<string, unknown>

  const name = typeof input.name === "string" ? input.name.trim() : ""
  const description = typeof input.description === "string" ? input.description.trim() : ""
  const location =
    input.location && typeof input.location === "object"
      ? (input.location as Record<string, unknown>)
      : {}
  const city = typeof location.city === "string" ? location.city.trim() : ""
  const subcity = typeof location.subcity === "string" ? location.subcity.trim() : ""
  const neighborhood = typeof location.neighborhood === "string" ? location.neighborhood.trim() : ""
  const totalUnits = Number(input.totalUnits)
  const priceFromEtb = Number(input.priceFromEtb)
  const completionDate = typeof input.completionDate === "string" ? input.completionDate.trim() : ""
  const status = PROJECT_STATUSES.includes(input.status as DeveloperProject["status"])
    ? (input.status as DeveloperProject["status"])
    : null
  const images = Array.isArray(input.images) ? input.images.filter(isImageRef).slice(0, 20) : []

  if (!name || name.length > 160) {
    return { ok: false, error: "Enter a project name up to 160 characters." }
  }
  if (!description || description.length > 5000) {
    return { ok: false, error: "Enter a description up to 5,000 characters." }
  }
  if (!city || !subcity || !neighborhood) {
    return { ok: false, error: "City, sub-city and neighbourhood are required." }
  }
  if (!Number.isInteger(totalUnits) || totalUnits < 1 || totalUnits > 100_000) {
    return { ok: false, error: "Enter a valid number of units." }
  }
  if (!Number.isFinite(priceFromEtb) || priceFromEtb <= 0) {
    return { ok: false, error: "Enter a valid starting price in ETB." }
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(completionDate) || Number.isNaN(new Date(completionDate).getTime())) {
    return { ok: false, error: "Choose a valid completion date." }
  }
  if (!status) {
    return { ok: false, error: "Choose a valid project status." }
  }

  return {
    ok: true,
    data: {
      name,
      description,
      location: { city, subcity, neighborhood },
      totalUnits,
      priceFromEtb,
      completionDate,
      status,
      images,
    },
  }
}
