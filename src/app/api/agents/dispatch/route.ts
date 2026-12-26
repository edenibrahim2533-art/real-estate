import { NextResponse } from "next/server"
import { apiError, requireApiUser } from "@/lib/api-helpers"
import { planDispatch } from "@/lib/agent-ops-store"
import { cancelDispatchTask, createDispatchTask, listDispatchTasksFor } from "@/lib/dispatch-store"

export async function GET(request: Request) {
  const auth = await requireApiUser(request, ["agent", "owner", "admin"])
  if (auth.response) return auth.response
  const url = new URL(request.url)

  if (url.searchParams.get("mine") === "1") {
    const tasks = await listDispatchTasksFor(auth.user)
    return NextResponse.json({ tasks })
  }

  const propertyId = url.searchParams.get("propertyId") ?? ""
  const fallbackMinutes = Number(url.searchParams.get("fallbackMinutes") ?? 10)
  if (!propertyId) return apiError("Choose a property to dispatch.")
  const plan = await planDispatch(propertyId, Number.isFinite(fallbackMinutes) ? fallbackMinutes : 10)
  if (!plan) return apiError("Property not found.", 404)
  return NextResponse.json({ plan })
}

export async function POST(request: Request) {
  const auth = await requireApiUser(request, ["owner", "admin"])
  if (auth.response) return auth.response
  const body = await request.json().catch(() => null)
  if (!body || typeof body.action !== "string") return apiError("Invalid request.")

  if (body.action === "create") {
    const result = await createDispatchTask(auth.user, {
      propertyId: typeof body.propertyId === "string" ? body.propertyId : undefined,
      fallbackMinutes: Number(body.fallbackMinutes),
      leadId: typeof body.leadId === "string" ? body.leadId : undefined,
    })
    return result.ok
      ? NextResponse.json({ task: result.task }, { status: 201 })
      : apiError(result.error ?? "Unable to start the dispatch.", result.status ?? 400)
  }

  if (body.action === "cancel") {
    if (typeof body.taskId !== "string") return apiError("A dispatch request ID is required.")
    const result = await cancelDispatchTask(auth.user, body.taskId)
    return result.ok
      ? NextResponse.json({ task: result.task })
      : apiError(result.error ?? "Unable to cancel the dispatch.", result.status ?? 400)
  }

  return apiError("Unsupported action.")
}
