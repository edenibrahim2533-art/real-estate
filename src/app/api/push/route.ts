import { NextResponse } from "next/server"
import { apiError, requireApiUser } from "@/lib/api-helpers"
import { countPushSubscriptions, getVapidKeys, parsePushSubscription, subscribeToPush, unsubscribeFromPush } from "@/lib/push-store"

export const runtime = "nodejs"

export async function GET(request: Request) {
  const auth = await requireApiUser(request)
  if (auth.response) return auth.response
  const [{ publicKey }, subscribedCount] = await Promise.all([
    getVapidKeys(),
    countPushSubscriptions(auth.user.id),
  ])
  return NextResponse.json({ publicKey, subscribed: subscribedCount > 0, subscriptions: subscribedCount })
}

export async function POST(request: Request) {
  const auth = await requireApiUser(request)
  if (auth.response) return auth.response
  const body = await request.json().catch(() => null)
  const subscription = parsePushSubscription(body?.subscription)
  if (!subscription) return apiError("A valid push subscription is required.")
  await subscribeToPush(auth.user.id, subscription, request.headers.get("user-agent"))
  return NextResponse.json({ ok: true, subscribed: true }, { status: 201 })
}

export async function DELETE(request: Request) {
  const auth = await requireApiUser(request)
  if (auth.response) return auth.response
  const body = await request.json().catch(() => null)
  const endpoint = typeof body?.endpoint === "string" ? body.endpoint.trim() : new URL(request.url).searchParams.get("endpoint") ?? ""
  if (!endpoint) return apiError("The subscription endpoint is required.")
  await unsubscribeFromPush(auth.user.id, endpoint)
  return NextResponse.json({ ok: true, subscribed: false })
}
