import { createHash } from "node:crypto"

const NOISE = new Set([
  "for", "sale", "rent", "in", "the", "a", "an", "and", "of", "with", "at", "by", "on",
  "new", "luxury", "modern", "beautiful", "spacious", "perfect", "prime", "located",
])

export function normalizeTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 1 && !NOISE.has(token))
    .sort()
    .join(" ")
}

function imageKey(url: string): string {
  const withoutQuery = url.split("?")[0].split("#")[0]
  const segments = withoutQuery.split("/")
  return segments[segments.length - 1].toLowerCase()
}

/** Stable hash of a listing's identity fields, used to catch re-posts at a glance. */
export function listingFingerprint(input: {
  title: string
  neighborhood: string
  subcity?: string
  areaSqm?: number
  priceEtb?: number
  images?: string[]
}): string {
  const payload = [
    normalizeTitle(input.title),
    (input.subcity ?? "").trim().toLowerCase(),
    (input.neighborhood ?? "").trim().toLowerCase(),
    Math.round(input.areaSqm ?? 0),
    Math.round(input.priceEtb ?? 0),
    imageFingerprint(input.images ?? []),
  ].join("|")
  return createHash("sha256").update(payload).digest("hex").slice(0, 32)
}

/** Hash of the sorted set of image file names, independent of host or query string. */
export function imageFingerprint(images: string[]): string {
  const keys = images.map(imageKey).filter(Boolean).sort()
  if (keys.length === 0) return ""
  return createHash("sha1").update(keys.join("|")).digest("hex").slice(0, 16)
}

/** Great-circle distance in metres between two WGS-84 points. */
export function distanceMeters(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const toRad = (value: number) => (value * Math.PI) / 180
  const earthRadius = 6_371_000
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const lat1 = toRad(a.lat)
  const lat2 = toRad(b.lat)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2
  return 2 * earthRadius * Math.asin(Math.min(1, Math.sqrt(h)))
}
