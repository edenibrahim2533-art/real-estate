import { NextResponse } from "next/server"
import { apiError, requireApiUser } from "@/lib/api-helpers"
import { cancelSubscription, listSubscriptions, subscribe, SUBSCRIPTION_PLANS, type PlanId } from "@/lib/monetisation-store"
import { listUsers } from "@/lib/data-store"

export async function GET(request: Request) {
  const auth = await requireApiUser(request)
  if (auth.response) return auth.response
  if (auth.user.role === "admin") {
    const subscriptions = await listSubscriptions()
    const users = await listUsers()
    return NextResponse.json({
      plans: SUBSCRIPTION_PLANS,
      subscriptions: subscriptions.map((item) => ({
        ...item,
        userName: users.find((user) => user.id === item.userId)?.name ?? "Unknown",
      })),
    })
  }
  return NextResponse.json({ plans: SUBSCRIPTION_PLANS, subscriptions: await listSubscriptions(auth.user.id) })
}

export async function POST(request: Request) {
  const auth = await requireApiUser(request, ["agent", "owner", "developer"])
  if (auth.response) return auth.response
  const body = await request.json().catch(() => null)
  const plan = typeof body?.plan === "string" ? (body.plan as PlanId) : null
  if (!plan || !SUBSCRIPTION_PLANS.some((item) => item.plan === plan)) return apiError("Choose a valid plan.")
  try {
    const subscription = await subscribe(auth.user.id, plan, auth.user)
    return NextResponse.json({ subscription }, { status: 201 })
  } catch (error) {
    return apiError(error instanceof Error ? error.message : "Unable to activate the plan.")
  }
}

export async function PATCH(request: Request) {
  const auth = await requireApiUser(request)
  if (auth.response) return auth.response
  const body = await request.json().catch(() => null)
  const id = typeof body?.id === "string" ? body.id : ""
  if (!id) return apiError("Subscription id is required.")
  const subscriptions = await listSubscriptions(auth.user.role === "admin" ? undefined : auth.user.id)
  if (!subscriptions.some((item) => item.id === id)) return apiError("Subscription not found.", 404)
  const subscription = await cancelSubscription(id, auth.user)
  return NextResponse.json({ subscription })
}
