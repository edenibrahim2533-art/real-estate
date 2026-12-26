import { and, desc, eq, inArray, lte } from "drizzle-orm"
import { db } from "@/lib/db"
import * as tables from "@/lib/db/schema"
import { planDispatch } from "@/lib/agent-ops-store"
import { createAudit, notify, nextId, nowIso, type UserRecord } from "@/lib/data-store"

/**
 * Timed agent dispatch. A property assignment request is offered to the top-ranked
 * available agent (from `planDispatch`); if they do not accept within the fallback window
 * the cron escalates the offer down the ranked candidate list.
 */

export type DispatchStatus = "offered" | "accepted" | "declined" | "exhausted" | "cancelled"

export interface DispatchHistoryEntry {
  at: string
  event: string
  agentUserId?: string
}

export interface DispatchTaskView {
  id: string
  propertyId: string
  propertyTitle: string
  leadId: string | null
  candidateIds: string[]
  currentIndex: number
  currentAgentId: string | null
  fallbackMinutes: number
  status: DispatchStatus
  createdBy: string
  acceptedBy: string | null
  nextEscalationAt: string | null
  history: DispatchHistoryEntry[]
  createdAt: string
  updatedAt: string
}

export interface DispatchResult {
  ok: boolean
  task?: DispatchTaskView
  error?: string
  status?: number
}

type DispatchRow = typeof tables.dispatchTasks.$inferSelect

function toView(row: DispatchRow, propertyTitle: string): DispatchTaskView {
  const candidateIds = (row.candidateIds as string[] | null) ?? []
  const status = row.status as DispatchStatus
  return {
    id: row.id,
    propertyId: row.propertyId,
    propertyTitle,
    leadId: row.leadId ?? null,
    candidateIds,
    currentIndex: row.currentIndex,
    currentAgentId: status === "offered" ? (candidateIds[row.currentIndex] ?? null) : null,
    fallbackMinutes: row.fallbackMinutes,
    status,
    createdBy: row.createdBy,
    acceptedBy: row.acceptedBy ?? null,
    nextEscalationAt: row.nextEscalationAt ?? null,
    history: (row.history as DispatchHistoryEntry[] | null) ?? [],
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  }
}

async function propertyTitleFor(propertyId: string): Promise<string> {
  const [property] = await db
    .select({ title: tables.properties.title })
    .from(tables.properties)
    .where(eq(tables.properties.id, propertyId))
    .limit(1)
  return property?.title ?? "Property"
}

export async function getDispatchTask(taskId: string): Promise<DispatchTaskView | undefined> {
  const [row] = await db.select().from(tables.dispatchTasks).where(eq(tables.dispatchTasks.id, taskId)).limit(1)
  if (!row) return undefined
  return toView(row, await propertyTitleFor(row.propertyId))
}

export async function listDispatchTasksFor(actor: UserRecord, limit = 50): Promise<DispatchTaskView[]> {
  const rows = await db
    .select()
    .from(tables.dispatchTasks)
    .orderBy(desc(tables.dispatchTasks.createdAt))
    .limit(Math.min(Math.max(limit, 1), 200))
  const visible = rows.filter((row) => {
    if (actor.role === "admin" || actor.role === "owner" || actor.role === "developer") {
      return actor.role === "admin" || row.createdBy === actor.id
    }
    const candidates = (row.candidateIds as string[] | null) ?? []
    return candidates.includes(actor.id) && row.status !== "cancelled"
  })
  if (visible.length === 0) return []
  const titles = new Map<string, string>()
  const propertyIds = Array.from(new Set(visible.map((row) => row.propertyId)))
  const properties = await db
    .select({ id: tables.properties.id, title: tables.properties.title })
    .from(tables.properties)
    .where(inArray(tables.properties.id, propertyIds))
  for (const property of properties) titles.set(property.id, property.title)
  return visible.map((row) => toView(row, titles.get(row.propertyId) ?? "Property"))
}

export async function createDispatchTask(
  actor: UserRecord,
  input: { propertyId?: string; fallbackMinutes?: number; leadId?: string },
): Promise<DispatchResult> {
  const propertyId = (input.propertyId ?? "").trim()
  if (!propertyId) return { ok: false, status: 400, error: "Choose a property to dispatch." }

  const [property] = await db.select().from(tables.properties).where(eq(tables.properties.id, propertyId)).limit(1)
  if (!property) return { ok: false, status: 404, error: "Property not found." }
  if (actor.role !== "admin" && property.ownerId !== actor.id) {
    return { ok: false, status: 403, error: "Only the property owner can request an agent for this property." }
  }

  const [active] = await db
    .select()
    .from(tables.dispatchTasks)
    .where(and(eq(tables.dispatchTasks.propertyId, propertyId), eq(tables.dispatchTasks.status, "offered")))
    .limit(1)
  if (active) return { ok: true, task: toView(active, property.title) }

  const fallbackMinutes = Math.min(120, Math.max(1, Math.round(Number(input.fallbackMinutes) || 10)))
  const plan = await planDispatch(propertyId, fallbackMinutes)
  const candidateIds = plan?.candidates.map((candidate) => candidate.userId) ?? []
  if (candidateIds.length === 0) {
    return { ok: false, status: 409, error: "No agent is currently available in this area. Try again later." }
  }

  const now = nowIso()
  const nextEscalationAt = new Date(Date.now() + fallbackMinutes * 60_000).toISOString()
  const history: DispatchHistoryEntry[] = [{ at: now, event: "created", agentUserId: candidateIds[0] }]
  const [row] = await db
    .insert(tables.dispatchTasks)
    .values({
      id: nextId("dispatch"),
      propertyId,
      leadId: input.leadId?.trim() || null,
      candidateIds,
      currentIndex: 0,
      fallbackMinutes,
      status: "offered",
      createdBy: actor.id,
      nextEscalationAt,
      history,
      createdAt: now,
      updatedAt: now,
    })
    .returning()

  await notify(
    candidateIds[0],
    "New property assignment offer",
    `${actor.name} offered you ${property.title}. Accept within ${fallbackMinutes} minutes or it moves to the next agent.`,
    "system",
  )
  await createAudit(actor, "dispatch.created", `${property.title}`, { taskId: row.id, candidateIds, fallbackMinutes })
  return { ok: true, task: toView(row, property.title) }
}

async function escalate(
  row: DispatchRow,
  propertyTitle: string,
  reason: "timeout" | "declined",
): Promise<{ outcome: "escalated" | "exhausted"; task: DispatchTaskView }> {
  const candidates = (row.candidateIds as string[] | null) ?? []
  const nextIndex = row.currentIndex + 1
  const now = nowIso()
  const history = [...((row.history as DispatchHistoryEntry[] | null) ?? [])]
  history.push({ at: now, event: `${reason}_by_${candidates[row.currentIndex] ?? "unknown"}`, agentUserId: candidates[row.currentIndex] })

  if (nextIndex >= candidates.length) {
    history.push({ at: now, event: "exhausted" })
    const [updated] = await db
      .update(tables.dispatchTasks)
      .set({ status: "exhausted", nextEscalationAt: null, history, updatedAt: now })
      .where(eq(tables.dispatchTasks.id, row.id))
      .returning()
    await notify(row.createdBy, "No agent accepted the assignment", `All ${candidates.length} agents passed on ${propertyTitle}. You can dispatch again or list it yourself.`, "system")
    return { outcome: "exhausted", task: toView(updated, propertyTitle) }
  }

  const nextAgent = candidates[nextIndex]
  history.push({ at: now, event: `offered_to_${nextAgent}`, agentUserId: nextAgent })
  const nextEscalationAt = new Date(Date.now() + row.fallbackMinutes * 60_000).toISOString()
  const [updated] = await db
    .update(tables.dispatchTasks)
    .set({ currentIndex: nextIndex, status: "offered", nextEscalationAt, history, updatedAt: now })
    .where(eq(tables.dispatchTasks.id, row.id))
    .returning()
  await notify(
    nextAgent,
    "New property assignment offer",
    `${propertyTitle} is offered to you (${reason === "timeout" ? "the previous agent did not respond in time" : "the previous agent declined"}). Accept within ${row.fallbackMinutes} minutes.`,
    "system",
  )
  return { outcome: "escalated", task: toView(updated, propertyTitle) }
}

export async function acceptDispatchTask(actor: UserRecord, taskId: string): Promise<DispatchResult> {
  const [row] = await db.select().from(tables.dispatchTasks).where(eq(tables.dispatchTasks.id, taskId)).limit(1)
  if (!row) return { ok: false, status: 404, error: "Dispatch request not found." }
  const candidates = (row.candidateIds as string[] | null) ?? []
  if (row.status !== "offered" || candidates[row.currentIndex] !== actor.id) {
    return { ok: false, status: 409, error: "This assignment is no longer offered to you." }
  }
  const now = nowIso()
  const history = [...((row.history as DispatchHistoryEntry[] | null) ?? []), { at: now, event: "accepted", agentUserId: actor.id }]
  const [updated] = await db
    .update(tables.dispatchTasks)
    .set({ status: "accepted", acceptedBy: actor.id, nextEscalationAt: null, history, updatedAt: now })
    .where(eq(tables.dispatchTasks.id, row.id))
    .returning()
  const propertyTitle = await propertyTitleFor(row.propertyId)
  await notify(row.createdBy, "Assignment accepted", `${actor.name} accepted ${propertyTitle} and will contact you shortly.`, "system")
  await createAudit(actor, "dispatch.accepted", `${propertyTitle}`, { taskId: row.id })
  return { ok: true, task: toView(updated, propertyTitle) }
}

export async function declineDispatchTask(actor: UserRecord, taskId: string): Promise<DispatchResult> {
  const [row] = await db.select().from(tables.dispatchTasks).where(eq(tables.dispatchTasks.id, taskId)).limit(1)
  if (!row) return { ok: false, status: 404, error: "Dispatch request not found." }
  const candidates = (row.candidateIds as string[] | null) ?? []
  if (row.status !== "offered" || candidates[row.currentIndex] !== actor.id) {
    return { ok: false, status: 409, error: "This assignment is no longer offered to you." }
  }
  const { task } = await escalate(row, await propertyTitleFor(row.propertyId), "declined")
  await createAudit(actor, "dispatch.declined", task.propertyTitle, { taskId: row.id })
  return { ok: true, task }
}

export async function cancelDispatchTask(actor: UserRecord, taskId: string): Promise<DispatchResult> {
  const [row] = await db.select().from(tables.dispatchTasks).where(eq(tables.dispatchTasks.id, taskId)).limit(1)
  if (!row) return { ok: false, status: 404, error: "Dispatch request not found." }
  if (actor.role !== "admin" && row.createdBy !== actor.id) {
    return { ok: false, status: 403, error: "Only the owner who requested the dispatch can cancel it." }
  }
  if (row.status !== "offered") return { ok: false, status: 409, error: "Only an open offer can be cancelled." }
  const now = nowIso()
  const history = [...((row.history as DispatchHistoryEntry[] | null) ?? []), { at: now, event: "cancelled" }]
  const [updated] = await db
    .update(tables.dispatchTasks)
    .set({ status: "cancelled", nextEscalationAt: null, history, updatedAt: now })
    .where(eq(tables.dispatchTasks.id, row.id))
    .returning()
  const propertyTitle = await propertyTitleFor(row.propertyId)
  await createAudit(actor, "dispatch.cancelled", propertyTitle, { taskId: row.id })
  return { ok: true, task: toView(updated, propertyTitle) }
}

/** Cron entry point: escalates overdue offers to the next ranked candidate. */
export async function runDispatchEscalations(): Promise<{ escalated: number; exhausted: number }> {
  const now = nowIso()
  const overdue = await db
    .select()
    .from(tables.dispatchTasks)
    .where(and(eq(tables.dispatchTasks.status, "offered"), lte(tables.dispatchTasks.nextEscalationAt, now)))
    .limit(50)
  let escalated = 0
  let exhausted = 0
  for (const row of overdue) {
    const { outcome } = await escalate(row, await propertyTitleFor(row.propertyId), "timeout")
    if (outcome === "escalated") escalated += 1
    else exhausted += 1
  }
  return { escalated, exhausted }
}
