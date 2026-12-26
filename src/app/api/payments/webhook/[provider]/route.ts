import { NextResponse } from "next/server"
import { applyPaymentWebhook, getProvider, providerStatus, verifyWebhookSignature } from "@/lib/payments"

export async function POST(request: Request, { params }: { params: Promise<{ provider: string }> }) {
  const { provider: providerId } = await params
  const provider = getProvider(providerId)
  if (!provider) return NextResponse.json({ error: "Unknown provider" }, { status: 404 })
  if (!(await providerStatus(provider)).configured) {
    return NextResponse.json({ error: "Provider credentials are not configured." }, { status: 503 })
  }
  const rawBody = await request.text()
  const signature =
    request.headers.get("x-ee-signature") ??
    request.headers.get("x-chapa-signature") ??
    request.headers.get("chapa-signature")
  if (!(await verifyWebhookSignature(providerId, rawBody, signature))) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 })
  }
  let payload: Record<string, unknown>
  try {
    payload = JSON.parse(rawBody) as Record<string, unknown>
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 })
  }
  const result = await applyPaymentWebhook(providerId, payload)
  if (!result.intent) return NextResponse.json({ error: "Unknown payment reference" }, { status: 404 })
  return NextResponse.json({ received: true, applied: result.applied, status: result.intent.status })
}
