import type { PropertyMedia } from "./data-store"

function isMediaRef(value: unknown): value is string {
  if (typeof value !== "string") return false
  const trimmed = value.trim()
  if (!trimmed || trimmed.length > 800) return false
  return trimmed.startsWith("/") || /^https?:\/\//i.test(trimmed)
}

export type MediaParse = { media: PropertyMedia | null; error?: string }

export function parseMediaInput(value: unknown): MediaParse {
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
