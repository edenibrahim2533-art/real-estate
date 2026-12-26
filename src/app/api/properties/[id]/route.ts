import { NextResponse } from "next/server"
import {
  createAudit,
  deleteProperty,
  getPropertyByKey,
  listAgentAssignments,
  recordPropertyView,
  updateProperty,
  userFromRequest,
  type Property,
  type PropertyMedia,
} from "@/lib/data-store"

const PROPERTY_TYPES: Property["propertyType"][] = ["house", "apartment", "condo", "land", "commercial", "villa"]
const MODERATION_STATUSES: Property["status"][] = ["published", "pending_review", "rejected", "sold", "rented"]
const CONTENT_FIELDS = [
  "title",
  "description",
  "purpose",
  "propertyType",
  "priceEtb",
  "priceUsd",
  "location",
  "lat",
  "lng",
  "bedrooms",
  "bathrooms",
  "areaSqm",
  "yearBuilt",
  "images",
  "amenities",
  "features",
  "media",
  "locationPrivacy",
  "cartaId",
] as const
const MODERATOR_FIELDS = ["status", "featured", "cartaVerified"] as const
const WRITABLE_FIELDS = new Set<string>([...CONTENT_FIELDS, ...MODERATOR_FIELDS])

function isImageRef(value: unknown): value is string {
  if (typeof value !== "string") return false
  const trimmed = value.trim()
  if (!trimmed || trimmed.length > 500) return false
  return trimmed.startsWith("/") || /^https?:\/\//i.test(trimmed)
}

function isMediaRef(value: unknown): value is string {
  if (typeof value !== "string") return false
  const trimmed = value.trim()
  if (!trimmed || trimmed.length > 800) return false
  return trimmed.startsWith("/") || /^https?:\/\//i.test(trimmed)
}

type MediaParse = { media: PropertyMedia | null; error?: string }

function parseMediaInput(value: unknown): MediaParse {
  if (value === null) return { media: null }
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { media: null, error: "Listing media must be an object." }
  }
  if (JSON.stringify(value).length > 200_000) {
    return { media: null, error: "Listing media is too large." }
  }
  const source = value as PropertyMedia
  if (source.panoramas !== undefined) {
    if (!Array.isArray(source.panoramas) || source.panoramas.length > 12) {
      return { media: null, error: "Up to 12 360° panoramas are supported." }
    }
    for (const scene of source.panoramas) {
      if (!scene || typeof scene !== "object" || !isMediaRef(scene.image)) {
        return { media: null, error: "Each panorama needs a valid image source." }
      }
    }
  }
  if (source.floorPlans !== undefined) {
    if (!Array.isArray(source.floorPlans) || source.floorPlans.length > 12) {
      return { media: null, error: "Up to 12 floor plans are supported." }
    }
    for (const plan of source.floorPlans) {
      if (!plan || typeof plan !== "object" || !isMediaRef(plan.src)) {
        return { media: null, error: "Each floor plan needs a valid image source." }
      }
    }
  }
  if (source.video !== undefined && source.video !== null) {
    const video = source.video
    if (typeof video !== "object" || Array.isArray(video)) {
      return { media: null, error: "The video entry must be an object." }
    }
    if (!isMediaRef(video.poster) || !Array.isArray(video.qualities) || video.qualities.length === 0) {
      return { media: null, error: "The property tour video needs a poster and at least one quality stream." }
    }
    for (const stream of video.qualities) {
      if (!stream || typeof stream !== "object" || !isMediaRef(stream.src)) {
        return { media: null, error: "Each video quality needs a valid stream source." }
      }
    }
  }
  if (source.model !== undefined && source.model !== null) {
    const model = source.model
    if (typeof model !== "object" || Array.isArray(model)) {
      return { media: null, error: "The 3D model entry must be an object." }
    }
    if (!Array.isArray(model.rooms) || !Number.isFinite(model.width) || !Number.isFinite(model.depth)) {
      return { media: null, error: "The 3D model needs dimensions and a room list." }
    }
  }
  return { media: source }
}

async function canManageListing(
  user: { id: string; role: string } | undefined,
  property: Property,
): Promise<boolean> {
  if (!user) return false
  if (user.role === "admin") return true
  if (property.ownerId === user.id || property.agent.id === user.id) return true
  if (user.role !== "agent") return false
  const assignments = await listAgentAssignments({ agentUserId: user.id, status: "active" })
  return assignments.some(
    (assignment) => assignment.propertyId === property.id || assignment.propertyId === property.slug,
  )
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const property = await getPropertyByKey(id)
  if (!property) {
    return NextResponse.json({ error: "Property not found" }, { status: 404 })
  }

  const user = await userFromRequest(request)
  const canSeeUnpublished = await canManageListing(user, property)
  if (property.status !== "published" && !canSeeUnpublished) {
    return NextResponse.json({ error: "Property not found" }, { status: 404 })
  }

  if (property.status === "published") {
    await recordPropertyView(property.id)
    property.viewsCount += 1
  }
  return NextResponse.json({ property })
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const user = await userFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const property = await getPropertyByKey(id)
  if (!property) {
    return NextResponse.json({ error: "Property not found" }, { status: 404 })
  }
  const isAdmin = user.role === "admin"
  const managesListing = await canManageListing(user, property)
  if (!isAdmin && !managesListing) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const body = await request.json().catch(() => null)
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }

  const unknownFields = Object.keys(body).filter((key) => !WRITABLE_FIELDS.has(key))
  if (unknownFields.length > 0) {
    return NextResponse.json(
      { error: `These fields cannot be updated: ${unknownFields.join(", ")}` },
      { status: 400 },
    )
  }

  const patch: Partial<Property> = {}

  if ("title" in body) {
    const title = typeof body.title === "string" ? body.title.trim() : ""
    if (!title || title.length > 160) {
      return NextResponse.json({ error: "Enter a listing title up to 160 characters." }, { status: 400 })
    }
    patch.title = title
  }

  if ("description" in body) {
    const description = typeof body.description === "string" ? body.description.trim() : ""
    if (!description || description.length > 5000) {
      return NextResponse.json({ error: "Enter a description up to 5,000 characters." }, { status: 400 })
    }
    patch.description = description
  }

  if ("purpose" in body) {
    if (body.purpose !== "sale" && body.purpose !== "rent") {
      return NextResponse.json({ error: "Choose sale or rent." }, { status: 400 })
    }
    patch.purpose = body.purpose
  }

  if ("propertyType" in body) {
    if (!PROPERTY_TYPES.includes(body.propertyType)) {
      return NextResponse.json({ error: "Choose a valid property type." }, { status: 400 })
    }
    patch.propertyType = body.propertyType
  }

  if ("priceEtb" in body) {
    const priceEtb = Number(body.priceEtb)
    if (!Number.isFinite(priceEtb) || priceEtb <= 0) {
      return NextResponse.json({ error: "Enter a valid price in ETB." }, { status: 400 })
    }
    patch.priceEtb = priceEtb
  }

  if ("priceUsd" in body) {
    const priceUsd = Number(body.priceUsd)
    if (!Number.isFinite(priceUsd) || priceUsd <= 0) {
      return NextResponse.json({ error: "Enter a valid price in USD." }, { status: 400 })
    }
    patch.priceUsd = priceUsd
  }

  if ("location" in body) {
    const location = body.location
    if (!location || typeof location !== "object") {
      return NextResponse.json({ error: "Enter a valid location." }, { status: 400 })
    }
    const city = typeof location.city === "string" ? location.city.trim() : ""
    const subcity = typeof location.subcity === "string" ? location.subcity.trim() : ""
    const neighborhood = typeof location.neighborhood === "string" ? location.neighborhood.trim() : ""
    const address =
      typeof location.address === "string" && location.address.trim()
        ? location.address.trim().slice(0, 200)
        : undefined
    if (!city || !subcity || !neighborhood) {
      return NextResponse.json({ error: "City, sub-city and neighbourhood are required." }, { status: 400 })
    }
    patch.location = { city, subcity, neighborhood, address }
  }

  for (const field of ["lat", "lng"] as const) {
    if (field in body && body[field] !== null && body[field] !== "") {
      const coord = Number(body[field])
      const limit = field === "lat" ? 90 : 180
      if (!Number.isFinite(coord) || Math.abs(coord) > limit) {
        return NextResponse.json({ error: "Enter valid map coordinates." }, { status: 400 })
      }
      patch[field] = coord
    }
  }

  for (const field of ["bedrooms", "bathrooms"] as const) {
    if (field in body) {
      const count = Number(body[field])
      if (!Number.isInteger(count) || count < 0 || count > 500) {
        return NextResponse.json({ error: "Enter valid bedroom and bathroom counts." }, { status: 400 })
      }
      patch[field] = count
    }
  }

  if ("areaSqm" in body) {
    const areaSqm = Number(body.areaSqm)
    if (!Number.isFinite(areaSqm) || areaSqm <= 0) {
      return NextResponse.json({ error: "Enter a valid area in square metres." }, { status: 400 })
    }
    patch.areaSqm = areaSqm
  }

  if ("yearBuilt" in body) {
    const yearBuilt = Number(body.yearBuilt)
    if (!Number.isInteger(yearBuilt) || yearBuilt < 1900 || yearBuilt > new Date().getFullYear() + 10) {
      return NextResponse.json({ error: "Enter a valid year built." }, { status: 400 })
    }
    patch.yearBuilt = yearBuilt
  }

  if ("images" in body) {
    const images = Array.isArray(body.images) ? body.images.filter(isImageRef).slice(0, 20) : []
    if (images.length === 0) {
      return NextResponse.json({ error: "Add at least one listing photo." }, { status: 400 })
    }
    patch.images = images
  }

  if ("amenities" in body) {
    patch.amenities = Array.isArray(body.amenities)
      ? body.amenities
          .filter((item: unknown): item is string => typeof item === "string" && item.trim().length > 0)
          .map((item: string) => item.trim().slice(0, 60))
          .slice(0, 40)
      : []
  }

  if ("features" in body) {
    patch.features = Array.isArray(body.features)
      ? body.features
          .filter((item: unknown): item is string => typeof item === "string" && item.trim().length > 0)
          .map((item: string) => item.trim().slice(0, 80))
          .slice(0, 40)
      : []
  }

  if ("media" in body) {
    const parsed = parseMediaInput(body.media)
    if (parsed.error) return NextResponse.json({ error: parsed.error }, { status: 400 })
    patch.media = parsed.media
  }

  if ("locationPrivacy" in body) {
    if (body.locationPrivacy !== "exact" && body.locationPrivacy !== "approximate") {
      return NextResponse.json({ error: "Choose exact or approximate location privacy." }, { status: 400 })
    }
    patch.locationPrivacy = body.locationPrivacy
  }

  if ("cartaId" in body) {
    if (typeof body.cartaId !== "string" || !body.cartaId.trim() || body.cartaId.trim().length > 80) {
      return NextResponse.json({ error: "Enter a valid Carta reference." }, { status: 400 })
    }
    patch.cartaId = body.cartaId.trim()
  }

  if ("status" in body) {
    if (!isAdmin) {
      return NextResponse.json({ error: "Only moderators can change listing status." }, { status: 403 })
    }
    if (!MODERATION_STATUSES.includes(body.status)) {
      return NextResponse.json({ error: "Choose a valid listing status." }, { status: 400 })
    }
    patch.status = body.status
  }

  if ("featured" in body) {
    if (typeof body.featured !== "boolean") {
      return NextResponse.json({ error: "Featured must be true or false." }, { status: 400 })
    }
    if (body.featured !== property.featured) {
      if (!isAdmin) {
        return NextResponse.json({ error: "Only moderators can feature a listing." }, { status: 403 })
      }
      patch.featured = body.featured
    }
  }

  if ("cartaVerified" in body) {
    if (typeof body.cartaVerified !== "boolean") {
      return NextResponse.json({ error: "Carta verification must be true or false." }, { status: 400 })
    }
    if (body.cartaVerified !== property.cartaVerified) {
      if (!isAdmin) {
        return NextResponse.json({ error: "Only moderators can verify a Carta title." }, { status: 403 })
      }
      patch.cartaVerified = body.cartaVerified
    }
  }

  const hasContentChange = Object.keys(patch).some(
    (key) => key !== "status" && key !== "featured" && key !== "cartaVerified",
  )
  if (!isAdmin && hasContentChange && property.status === "published") {
    // Edited listings return to the moderation queue before they are public again.
    patch.status = "pending_review"
    patch.featured = false
  }

  const updated = await updateProperty(property.id, patch)
  if (!updated) {
    return NextResponse.json({ error: "Property not found" }, { status: 404 })
  }

  if (!isAdmin && patch.status === "pending_review") {
    await createAudit(user, "listing.resubmitted", `${updated.title} edited and returned to moderation`, {
      propertyId: updated.id,
    })
  } else if (isAdmin && ("status" in patch || "cartaVerified" in patch || "featured" in patch)) {
    await createAudit(
      user,
      "listing.moderated",
      `${updated.title} → status ${updated.status}, carta ${updated.cartaVerified ? "verified" : "unverified"}, featured ${updated.featured}`,
      { propertyId: updated.id },
    )
  } else if (hasContentChange) {
    await createAudit(user, "listing.updated", `${updated.title} details updated`, { propertyId: updated.id })
  }

  return NextResponse.json({ property: updated })
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const user = await userFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const property = await getPropertyByKey(id)
  if (!property) {
    return NextResponse.json({ error: "Property not found" }, { status: 404 })
  }
  const managesListing = await canManageListing(user, property)
  if (!managesListing && user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const ok = await deleteProperty(property.id)
  if (!ok) {
    return NextResponse.json({ error: "Property not found" }, { status: 404 })
  }
  await createAudit(user, "listing.deleted", `${property.title} (${property.id}) removed`)

  return NextResponse.json({ success: true })
}
