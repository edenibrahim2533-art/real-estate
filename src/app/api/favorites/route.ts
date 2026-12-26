import { NextResponse } from "next/server"
import { getSavedProperties, saveProperty, unsaveProperty, userFromRequest } from "@/lib/data-store"
import { resolvePublicPropertyTarget } from "@/lib/catalogue"

async function resolvePropertyKey(value: unknown): Promise<string | null> {
  const target = await resolvePublicPropertyTarget(value)
  return target ? target.propertyId : null
}

export async function GET(request: Request) {
  const user = await userFromRequest(request)
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  return NextResponse.json({ favorites: await getSavedProperties(user.id) })
}

export async function POST(request: Request) {
  const user = await userFromRequest(request)
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await request.json().catch(() => null)
  const propertyId = await resolvePropertyKey(body?.propertyId)
  if (!propertyId) return NextResponse.json({ error: "Unknown property" }, { status: 400 })

  return NextResponse.json({ favorites: await saveProperty(user.id, propertyId) })
}

export async function DELETE(request: Request) {
  const user = await userFromRequest(request)
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const fromQuery = new URL(request.url).searchParams.get("propertyId")
  const body = fromQuery ? null : await request.json().catch(() => null)
  const propertyId = await resolvePropertyKey(fromQuery ?? body?.propertyId)
  if (!propertyId) return NextResponse.json({ error: "Unknown property" }, { status: 400 })

  return NextResponse.json({ favorites: await unsaveProperty(user.id, propertyId) })
}
