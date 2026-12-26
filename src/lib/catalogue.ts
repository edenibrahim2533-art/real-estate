import { listings, type Listing } from "./ee-data"
import {
  findAssignedAgent,
  getPropertyByKey,
  listAgentAssignments,
  listProperties,
  type Property,
  type UserRecord,
} from "./data-store"
import { listingFromProperty, recordFromProperty, type PropertyRecord } from "./property-details"

/** Public listing key used in URLs, favorites and inquiries. */
export const propertyKey = (property: Pick<Property, "id" | "slug">) => property.slug ?? property.id

export async function getPublishedProperty(key: string): Promise<Property | null> {
  const property = await getPropertyByKey(key)
  return property && property.status === "published" ? property : null
}

export async function getPublishedPropertyRecord(key: string): Promise<PropertyRecord | null> {
  const property = await getPublishedProperty(key)
  return property ? recordFromProperty(property) : null
}

export async function listPublishedListings(): Promise<Listing[]> {
  const rows = await listProperties({ status: "published", sortBy: "createdAt", sortDir: "desc" })
  return rows.map(listingFromProperty)
}

export async function similarPublishedListings(listing: Listing, limit = 3): Promise<Listing[]> {
  const all = (await listPublishedListings()).filter((item) => item.slug !== listing.slug)
  const sameType = all.filter((item) => item.type === listing.type)
  const nearby = all.filter((item) => item.type !== listing.type && item.neighborhood === listing.neighborhood)
  const rest = all.filter((item) => item.type !== listing.type && item.neighborhood !== listing.neighborhood)
  return [...sameType, ...nearby, ...rest].slice(0, limit)
}

export async function listPublishedRecords(): Promise<PropertyRecord[]> {
  const rows = await listProperties({ status: "published", sortBy: "createdAt", sortDir: "desc" })
  return rows.map(recordFromProperty)
}

/**
 * Resolves a public property key (slug or id) to the record used by inquiries,
 * viewings and offers. Falls back to the static catalogue for pristine installs.
 */
export async function resolvePublicPropertyTarget(
  key: unknown,
): Promise<{ propertyId: string; propertyTitle: string; ownerId?: string } | null> {
  if (typeof key !== "string") return null
  const trimmed = key.trim()
  if (!trimmed || trimmed.length > 120) return null
  const property = await getPropertyByKey(trimmed)
  if (property) {
    if (property.status === "rejected" || property.status === "archived") return null
    return { propertyId: propertyKey(property), propertyTitle: property.title, ownerId: property.ownerId }
  }
  const listing = listings.find((item) => item.slug === trimmed)
  if (listing) return { propertyId: listing.slug, propertyTitle: listing.title }
  return null
}

/** Keys (slug and id) for every listing a user owns, represents, or is assigned to. */
export async function manageablePropertyKeys(user: UserRecord): Promise<string[]> {
  const [owned, assignments] = await Promise.all([
    listProperties({ ownerId: user.id, status: "all" }),
    user.role === "agent" ? listAgentAssignments({ agentUserId: user.id, status: "active" }) : Promise.resolve([]),
  ])
  const keys = new Set<string>()
  for (const property of owned) {
    keys.add(property.id)
    if (property.slug) keys.add(property.slug)
  }
  for (const assignment of assignments) keys.add(assignment.propertyId)
  return [...keys]
}

/** The agent who should receive leads for a listing: explicit assignment first, then listing agent. */
export async function resolveListingAgent(property: Property): Promise<{ id: string; name: string } | null> {
  const assignment = await findAssignedAgent(propertyKey(property))
  if (assignment) return { id: assignment.agentUserId, name: assignment.agentName }
  if (property.agent?.id) return { id: property.agent.id, name: property.agent.name }
  return null
}
