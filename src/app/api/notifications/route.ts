import { NextResponse } from "next/server"
import { listNotifications, markAllNotificationsRead, markNotificationRead, userFromRequest } from "@/lib/data-store"

export async function GET(request: Request) {
  const user = await userFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const notifications = await listNotifications(user.id)
  return NextResponse.json({ notifications })
}

export async function PATCH(request: Request) {
  const user = await userFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json().catch(() => null)

  if (body?.all) {
    await markAllNotificationsRead(user.id)
  } else if (typeof body?.id === "string") {
    await markNotificationRead(body.id, user.id)
  }

  return NextResponse.json({ success: true })
}
