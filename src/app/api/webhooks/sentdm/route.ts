import { NextResponse } from "next/server"
import { verifySentWebhook } from "@/lib/sentdm"
import { applySentWebhookEvent } from "@/lib/sms-delivery"

/**
 * Sent.dm webhook receiver.
 * Verifies the Svix-style signature on the raw body before parsing, then records the
 * event idempotently by `webhook-id` and updates the SMS delivery record.
 */
export async function POST(request: Request) {
  const rawBody = await request.text()
  const verification = verifySentWebhook({
    id: request.headers.get("webhook-id"),
    timestamp: request.headers.get("webhook-timestamp"),
    signature: request.headers.get("webhook-signature"),
    rawBody,
  })
  if (!verification.valid) {
    const reason = "reason" in verification ? verification.reason : "invalid signature"
    const status = reason === "webhook secret not configured" ? 503 : 400
    return NextResponse.json({ error: reason }, { status })
  }

  let payload: unknown
  try {
    payload = JSON.parse(rawBody)
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 })
  }
  const body = payload && typeof payload === "object" && !Array.isArray(payload) ? (payload as Record<string, unknown>) : {}
  const event = typeof body.event === "string" ? body.event : typeof body.type === "string" ? body.type : "unknown"
  const eventId = request.headers.get("webhook-id") as string

  try {
    const result = await applySentWebhookEvent({ eventId, event, payload: body })
    return NextResponse.json({ received: true, duplicate: result.duplicate, matched: result.matched, status: result.status })
  } catch {
    // Non-2xx lets Sent retry with the same webhook-id.
    return NextResponse.json({ error: "Unable to store the event." }, { status: 503 })
  }
}
