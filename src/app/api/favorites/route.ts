import { NextResponse } from "next/server"
import {
  getSavedProperties,
  properties,
  saveProperty,
  unsaveProperty,
  userFromRequest,
} from "@/lib/data-store"
import { listings } from "@/lib/ee-data"

function resolvePropertyKey(value: unknown): string | null {
  if (typeof value !== "string") return null
  const key = value.trim()
  if (!key || key.length > 120) return null
  const known = listings.some((listing) => listing.slug === key) || properties.some((property) => property.id === key)
  return known ? key : null
}

export async function GET(request: Request) {
  const user = userFromRequest(request)
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  return NextResponse.json({ favorites: getSavedProperties(user.id) })
}

export async function POST(request: Request) {
  const user = userFromRequest(request)
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await request.json().catch(() => null)
  const propertyId = resolvePropertyKey(body?.propertyId)
  if (!propertyId) return NextResponse.json({ error: "Unknown property" }, { status: 400 })

  return NextResponse.json({ favorites: saveProperty(user.id, propertyId) })
}

export async function DELETE(request: Request) {
  const user = userFromRequest(request)
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const fromQuery = new URL(request.url).searchParams.get("propertyId")
  const body = fromQuery ? null : await request.json().catch(() => null)
  const propertyId = resolvePropertyKey(fromQuery ?? body?.propertyId)
  if (!propertyId) return NextResponse.json({ error: "Unknown property" }, { status: 400 })

  return NextResponse.json({ favorites: unsaveProperty(user.id, propertyId) })
}
