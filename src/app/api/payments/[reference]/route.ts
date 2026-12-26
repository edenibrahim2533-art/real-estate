import { NextResponse } from "next/server"
import { apiError, requireApiUser } from "@/lib/api-helpers"
import { findPaymentIntent, syncChapaPayment } from "@/lib/payments"
import { rateLimit } from "@/lib/rate-limit"

/**
 * Status of one intent for its owner (or an admin). A pending Chapa intent is reconciled against
 * Chapa's verify endpoint before answering, so a missed webhook or callback cannot leave a paid
 * top-up stuck as pending.
 */
export async function GET(request: Request, { params }: { params: Promise<{ reference: string }> }) {
  const auth = await requireApiUser(request)
  if (auth.response) return auth.response
  const { reference } = await params
  let intent = await findPaymentIntent(reference)
  if (!intent || (intent.userId !== auth.user.id && auth.user.role !== "admin")) {
    return apiError("Payment not found.", 404)
  }
  if (intent.provider === "chapa" && intent.status === "pending") {
    const limit = rateLimit(`payment-sync:${auth.user.id}`, 60, 5 * 60 * 1000)
    if (limit.ok) {
      const result = await syncChapaPayment(intent.reference)
      if (result.intent) intent = result.intent
    }
  }
  return NextResponse.json({ intent })
}
