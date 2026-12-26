import { NextResponse } from "next/server"
import { apiError, requireApiUser } from "@/lib/api-helpers"
import { BADGES, grantBadge, listBadges, revokeBadge, type BadgeId } from "@/lib/monetisation-store"

export async function GET(request: Request) {
  const auth = await requireApiUser(request)
  if (auth.response) return auth.response
  const url = new URL(request.url)
  const userId = url.searchParams.get("userId") ?? (auth.user.role === "admin" ? undefined : auth.user.id)
  return NextResponse.json({ badges: await listBadges(userId), catalog: BADGES })
}

export async function POST(request: Request) {
  const auth = await requireApiUser(request, ["admin"])
  if (auth.response) return auth.response
  const body = await request.json().catch(() => null)
  const userId = typeof body?.userId === "string" ? body.userId : ""
  const badge = body?.badge as BadgeId
  if (!userId || !BADGES.some((item) => item.badge === badge)) return apiError("Choose a user and a valid badge.")
  try {
    const granted = await grantBadge(userId, badge, auth.user, typeof body?.expiresAt === "string" ? body.expiresAt : undefined)
    return NextResponse.json({ badge: granted }, { status: 201 })
  } catch (error) {
    return apiError(error instanceof Error ? error.message : "Unable to grant the badge.")
  }
}

export async function DELETE(request: Request) {
  const auth = await requireApiUser(request, ["admin"])
  if (auth.response) return auth.response
  const id = new URL(request.url).searchParams.get("id") ?? ""
  if (!id) return apiError("Badge id is required.")
  const removed = await revokeBadge(id, auth.user)
  if (!removed) return apiError("Badge not found.", 404)
  return NextResponse.json({ success: true })
}
