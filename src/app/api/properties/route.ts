import { NextResponse } from "next/server"
import { randomBytes } from "node:crypto"
import {
  createAudit,
  createProperty,
  findDuplicateProperties,
  getPropertyByKey,
  listAgentAssignments,
  listProperties,
  notify,
  userFromRequest,
  type Property,
  type PropertyFilters,
  type PropertySortKey,
  type PropertyStatus,
} from "@/lib/data-store"
import { parseMediaInput } from "@/lib/property-media"

const PROPERTY_TYPES: Property["propertyType"][] = ["house", "apartment", "condo", "land", "commercial", "villa"]
const PROPERTY_STATUSES: PropertyStatus[] = ["published", "pending_review", "sold", "rented", "rejected", "archived"]
const SORT_KEYS: PropertySortKey[] = ["createdAt", "priceEtb", "viewsCount", "updatedAt"]
const MAX_IMAGES = 20
const MAX_AMENITIES = 40
const LISTING_ROLES = ["owner", "agent", "developer", "admin"]

function isImageRef(value: unknown): value is string {
  if (typeof value !== "string") return false
  const trimmed = value.trim()
  if (!trimmed || trimmed.length > 500) return false
  return trimmed.startsWith("/") || /^https?:\/\//i.test(trimmed)
}

function slugify(value: string) {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 70) || "listing"
  )
}

async function uniqueSlug(title: string): Promise<string> {
  const base = slugify(title)
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const candidate = `${base}-${randomBytes(2).toString("hex")}`
    if (!(await getPropertyByKey(candidate))) return candidate
  }
  return `${base}-${Date.now().toString(36)}`
}

function parseFilters(params: URLSearchParams): PropertyFilters {
  const filters: PropertyFilters = {}
  const numeric = (key: string) => {
    const raw = params.get(key)
    if (raw === null || raw === "") return undefined
    const parsed = Number(raw)
    return Number.isFinite(parsed) ? parsed : undefined
  }
  const q = params.get("q") ?? params.get("search")
  if (q) filters.q = q.trim()
  const location = params.get("location")
  if (location) filters.location = location.trim()
  filters.minPrice = numeric("minPrice")
  filters.maxPrice = numeric("maxPrice")
  filters.minBedrooms = numeric("minBedrooms")
  const limit = numeric("limit")
  if (limit !== undefined) filters.limit = limit
  const propertyType = params.get("propertyType")
  if (propertyType && PROPERTY_TYPES.includes(propertyType as Property["propertyType"])) {
    filters.propertyType = propertyType
  }
  const purpose = params.get("purpose")
  if (purpose === "sale" || purpose === "rent") filters.purpose = purpose
  const featured = params.get("featured")
  if (featured !== null) filters.featured = featured === "true"
  const cartaVerified = params.get("cartaVerified")
  if (cartaVerified !== null) filters.cartaVerified = cartaVerified === "true"
  const sortBy = params.get("sortBy")
  if (sortBy && SORT_KEYS.includes(sortBy as PropertySortKey)) filters.sortBy = sortBy as PropertySortKey
  const sortDir = params.get("sortDir")
  if (sortDir === "asc" || sortDir === "desc") filters.sortDir = sortDir
  return filters
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const user = await userFromRequest(request)
  const filters = parseFilters(params)
  const wantsMine = params.get("mine") === "1" || params.get("mine") === "true"
  const requestedStatus = params.get("status")

  if (requestedStatus && requestedStatus !== "published" && requestedStatus !== "all" && !wantsMine) {
    // Unpublished listings stay private to moderators and their owners.
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }
  }

  if (wantsMine) {
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    if (user.role === "agent") {
      const assignments = await listAgentAssignments({ agentUserId: user.id, status: "active" })
      const own = await listProperties({ ownerId: user.id, status: "all" })
      const keys = new Set<string>()
      for (const property of own) {
        keys.add(property.id)
        if (property.slug) keys.add(property.slug)
      }
      for (const assignment of assignments) keys.add(assignment.propertyId)
      filters.ids = [...keys]
      filters.status = "all"
    } else {
      filters.ownerId = user.id
      if (requestedStatus && PROPERTY_STATUSES.includes(requestedStatus as PropertyStatus)) {
        filters.status = requestedStatus as PropertyStatus
      } else if (requestedStatus !== "all") {
        filters.status = "all"
      }
    }
  } else if (user?.role === "admin" && requestedStatus) {
    if (requestedStatus === "all" || PROPERTY_STATUSES.includes(requestedStatus as PropertyStatus)) {
      filters.status = requestedStatus as PropertyStatus | "all"
    }
  } else if (user?.role !== "admin") {
    filters.status = "published"
  }

  const properties = await listProperties(filters)
  return NextResponse.json({ properties })
}

export async function POST(request: Request) {
  const user = await userFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  if (!LISTING_ROLES.includes(user.role)) {
    return NextResponse.json(
      { error: "Only owners, agents and developers can publish listings." },
      { status: 403 },
    )
  }

  const body = await request.json().catch(() => null)
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }

  const title = typeof body.title === "string" ? body.title.trim() : ""
  const description = typeof body.description === "string" ? body.description.trim() : ""
  const purpose = body.purpose === "sale" || body.purpose === "rent" ? body.purpose : null
  const propertyType = PROPERTY_TYPES.includes(body.propertyType)
    ? (body.propertyType as Property["propertyType"])
    : null
  const priceEtb = Number(body.priceEtb)
  const priceUsd =
    body.priceUsd === undefined || body.priceUsd === null || body.priceUsd === ""
      ? undefined
      : Number(body.priceUsd)
  const bedrooms = Number(body.bedrooms ?? 0)
  const bathrooms = Number(body.bathrooms ?? 0)
  const areaSqm = Number(body.areaSqm)
  const yearBuilt =
    body.yearBuilt === undefined || body.yearBuilt === null || body.yearBuilt === ""
      ? undefined
      : Number(body.yearBuilt)
  const location = body.location && typeof body.location === "object" ? body.location : {}
  const city = typeof location.city === "string" ? location.city.trim() : ""
  const subcity = typeof location.subcity === "string" ? location.subcity.trim() : ""
  const neighborhood = typeof location.neighborhood === "string" ? location.neighborhood.trim() : ""
  const address =
    typeof location.address === "string" && location.address.trim()
      ? location.address.trim().slice(0, 200)
      : undefined
  const images = Array.isArray(body.images) ? body.images.filter(isImageRef).slice(0, MAX_IMAGES) : []
  const amenities = Array.isArray(body.amenities)
    ? body.amenities
        .filter((item: unknown): item is string => typeof item === "string" && item.trim().length > 0)
        .map((item: string) => item.trim().slice(0, 60))
        .slice(0, MAX_AMENITIES)
    : []

  if (
    !title ||
    title.length > 160 ||
    !description ||
    description.length > 5000 ||
    !purpose ||
    !propertyType ||
    !city ||
    !subcity ||
    !neighborhood
  ) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
  }
  if (!Number.isFinite(priceEtb) || priceEtb <= 0) {
    return NextResponse.json({ error: "Enter a valid price in ETB." }, { status: 400 })
  }
  if (priceUsd !== undefined && (!Number.isFinite(priceUsd) || priceUsd <= 0)) {
    return NextResponse.json({ error: "Enter a valid price in USD." }, { status: 400 })
  }
  if (!Number.isFinite(areaSqm) || areaSqm <= 0) {
    return NextResponse.json({ error: "Enter a valid area in square metres." }, { status: 400 })
  }
  if (
    !Number.isInteger(bedrooms) ||
    bedrooms < 0 ||
    bedrooms > 500 ||
    !Number.isInteger(bathrooms) ||
    bathrooms < 0 ||
    bathrooms > 500
  ) {
    return NextResponse.json({ error: "Enter valid bedroom and bathroom counts." }, { status: 400 })
  }
  if (
    yearBuilt !== undefined &&
    (!Number.isInteger(yearBuilt) || yearBuilt < 1900 || yearBuilt > new Date().getFullYear() + 10)
  ) {
    return NextResponse.json({ error: "Enter a valid year built." }, { status: 400 })
  }
  if (images.length === 0) {
    return NextResponse.json({ error: "Add at least one listing photo." }, { status: 400 })
  }
  const parsedMedia = parseMediaInput(body.media ?? null)
  if (parsedMedia.error) {
    return NextResponse.json({ error: parsedMedia.error }, { status: 400 })
  }

  const duplicates = await findDuplicateProperties({ title, neighborhood, priceEtb })
  const primaryDuplicate = duplicates[0]

  const property = await createProperty({
    slug: await uniqueSlug(title),
    title,
    description,
    purpose,
    propertyType,
    status: "pending_review",
    priceEtb,
    priceUsd,
    location: { city, subcity, neighborhood, address },
    bedrooms,
    bathrooms,
    areaSqm,
    yearBuilt,
    images,
    amenities,
    media: parsedMedia.media,
    featured: false,
    cartaVerified: false,
    cartaId:
      typeof body.cartaId === "string" && body.cartaId.trim() ? body.cartaId.trim().slice(0, 80) : undefined,
    ownerId: user.id,
    agent: {
      id: user.id,
      name: user.name,
      agency: user.agency ?? user.name,
      phone: user.phone ?? "—",
      email: user.email,
    },
    duplicateOfId: primaryDuplicate ? primaryDuplicate.id : null,
  })

  await createAudit(user, "listing.submitted", `New listing ${property.id}: ${title}`, { propertyId: property.id })
  if (primaryDuplicate) {
    await createAudit(
      user,
      "listing.duplicate_suspected",
      `${title} resembles ${primaryDuplicate.title} (${primaryDuplicate.reason}); linked to ${primaryDuplicate.id}`,
      { propertyId: property.id, duplicateOfId: primaryDuplicate.id, duplicates },
    )
    await notify(
      user.id,
      "Similar listing detected",
      `Your listing "${title}" looks similar to "${primaryDuplicate.title}" in ${neighborhood}. It is linked and flagged for moderator review.`,
      "system",
    )
  }

  return NextResponse.json({ property, duplicates }, { status: 201 })
}
