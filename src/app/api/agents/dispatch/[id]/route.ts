import { NextResponse } from "next/server"
import { apiError, requireApiUser } from "@/lib/api-helpers"
import { acceptDispatchTask, declineDispatchTask, getDispatchTask } from "@/lib/dispatch-store"

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiUser(request, ["agent", "owner", "admin"])
  if (auth.response) return auth.response
  const { id } = await params
  const task = await getDispatchTask(id)
  if (!task) return apiError("Dispatch request not found.", 404)
  const canView =
    auth.user.role === "admin" ||
    task.createdBy === auth.user.id ||
    task.candidateIds.includes(auth.user.id) ||
    task.acceptedBy === auth.user.id
  if (!canView) return apiError("Dispatch request not found.", 404)
  return NextResponse.json({ task })
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiUser(request, ["agent", "admin"])
  if (auth.response) return auth.response
  const { id } = await params
  const body = await request.json().catch(() => null)
  if (!body || typeof body.action !== "string") return apiError("Invalid request.")

  const result =
    body.action === "accept"
      ? await acceptDispatchTask(auth.user, id)
      : body.action === "decline"
        ? await declineDispatchTask(auth.user, id)
        : { ok: false, status: 400, error: "Unsupported action." }

  return result.ok
    ? NextResponse.json({ task: result.task })
    : apiError(result.error ?? "Unable to update the dispatch.", result.status ?? 400)
}
