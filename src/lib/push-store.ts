import { randomUUID } from "node:crypto"
import { generateVAPIDKeys, sendNotification, setVapidDetails } from "web-push"
import { eq } from "drizzle-orm"
import { db } from "@/lib/db"
import * as tables from "@/lib/db/schema"

/**
 * Browser push notifications (Web Push / VAPID).
 *
 * The VAPID key pair is generated once on first use and kept in `app_settings`, so the
 * feature needs no manual key configuration. Sending is best-effort: expired endpoints
 * (404/410) are pruned automatically.
 */

const VAPID_SETTING_KEY = "vapid_keys"
const VAPID_SUBJECT = process.env.VAPID_SUBJECT || "mailto:notifications@ethioestate.et"

export interface VapidKeys {
  publicKey: string
  privateKey: string
}

export interface PushPayload {
  title: string
  body: string
  url?: string
  tag?: string
}

let cachedKeys: VapidKeys | null = null

export async function getVapidKeys(): Promise<VapidKeys> {
  if (cachedKeys) return cachedKeys
  const [row] = await db.select().from(tables.appSettings).where(eq(tables.appSettings.key, VAPID_SETTING_KEY)).limit(1)
  if (row) {
    cachedKeys = JSON.parse(row.value) as VapidKeys
    return cachedKeys
  }
  const generated = generateVAPIDKeys()
  await db
    .insert(tables.appSettings)
    .values({ key: VAPID_SETTING_KEY, value: JSON.stringify(generated), updatedAt: new Date().toISOString() })
    .onConflictDoNothing()
  const [stored] = await db.select().from(tables.appSettings).where(eq(tables.appSettings.key, VAPID_SETTING_KEY)).limit(1)
  cachedKeys = stored ? (JSON.parse(stored.value) as VapidKeys) : generated
  return cachedKeys
}

export interface PushSubscriptionInput {
  endpoint: string
  keys: { p256dh: string; auth: string }
}

export function parsePushSubscription(value: unknown): PushSubscriptionInput | null {
  if (!value || typeof value !== "object") return null
  const candidate = value as { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } }
  const endpoint = typeof candidate.endpoint === "string" ? candidate.endpoint.trim() : ""
  const p256dh = typeof candidate.keys?.p256dh === "string" ? candidate.keys.p256dh.trim() : ""
  const auth = typeof candidate.keys?.auth === "string" ? candidate.keys.auth.trim() : ""
  if (!endpoint.startsWith("https://") || endpoint.length > 600) return null
  if (!p256dh || p256dh.length > 200 || !auth || auth.length > 100) return null
  return { endpoint, keys: { p256dh, auth } }
}

export async function subscribeToPush(
  userId: string,
  input: PushSubscriptionInput,
  userAgent: string | null,
): Promise<void> {
  const timestamp = new Date().toISOString()
  await db
    .insert(tables.pushSubscriptions)
    .values({
      id: `ps_${randomUUID()}`,
      userId,
      endpoint: input.endpoint,
      p256dh: input.keys.p256dh,
      auth: input.keys.auth,
      userAgent: userAgent?.slice(0, 300) ?? null,
      createdAt: timestamp,
    })
    .onConflictDoUpdate({
      target: tables.pushSubscriptions.endpoint,
      set: { userId, p256dh: input.keys.p256dh, auth: input.keys.auth, userAgent: userAgent?.slice(0, 300) ?? null, createdAt: timestamp },
    })
}

export async function unsubscribeFromPush(userId: string, endpoint: string): Promise<void> {
  const rows = await db.select().from(tables.pushSubscriptions).where(eq(tables.pushSubscriptions.endpoint, endpoint)).limit(1)
  if (rows[0] && rows[0].userId === userId) {
    await db.delete(tables.pushSubscriptions).where(eq(tables.pushSubscriptions.endpoint, endpoint))
  }
}

export async function countPushSubscriptions(userId: string): Promise<number> {
  const rows = await db.select({ id: tables.pushSubscriptions.id }).from(tables.pushSubscriptions).where(eq(tables.pushSubscriptions.userId, userId))
  return rows.length
}

/** Sends a push notification to every subscribed browser for the user; returns how many were accepted. */
export async function sendPushToUser(userId: string, payload: PushPayload): Promise<{ sent: number }> {
  const subscriptions = await db.select().from(tables.pushSubscriptions).where(eq(tables.pushSubscriptions.userId, userId))
  if (subscriptions.length === 0) return { sent: 0 }

  const keys = await getVapidKeys()
  setVapidDetails(VAPID_SUBJECT, keys.publicKey, keys.privateKey)
  const body = JSON.stringify(payload)
  let sent = 0

  await Promise.all(
    subscriptions.map(async (subscription) => {
      try {
        await sendNotification(
          { endpoint: subscription.endpoint, keys: { p256dh: subscription.p256dh, auth: subscription.auth } },
          body,
          { TTL: 3600 },
        )
        sent += 1
      } catch (error) {
        const statusCode = (error as { statusCode?: number })?.statusCode
        if (statusCode === 404 || statusCode === 410) {
          await db.delete(tables.pushSubscriptions).where(eq(tables.pushSubscriptions.endpoint, subscription.endpoint))
        }
      }
    }),
  )
  return { sent }
}
