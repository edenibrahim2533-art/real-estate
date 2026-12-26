import { randomUUID } from "node:crypto"
import { NextResponse } from "next/server"
import { apiError, requireApiUser } from "@/lib/api-helpers"
import { requestOrigin } from "@/lib/app-origin"
import { createPaymentIntent, PaymentBlockedError, PaymentCheckoutError } from "@/lib/payments"
import { rateLimit } from "@/lib/rate-limit"

const MIN_TOPUP_ETB = 10
const MAX_TOPUP_ETB = 500_000

/**
 * Starts a Chapa hosted-checkout wallet top-up. The reference, purpose and amount rules are set
 * here on the server; the wallet is only credited after Chapa confirms the payment.
 */
export async function POST(request: Request) {
  const auth = await requireApiUser(request)
  if (auth.response) return auth.response
  const limit = rateLimit(`wallet-topup:${auth.user.id}`, 10, 10 * 60 * 1000)
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many top-up attempts. Try again shortly." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
    )
  }
  const body = await request.json().catch(() => null)
  const amountEtb = Number(body?.amountEtb)
  if (!Number.isInteger(amountEtb) || amountEtb < MIN_TOPUP_ETB || amountEtb > MAX_TOPUP_ETB) {
    return apiError(`Enter a whole amount between ${MIN_TOPUP_ETB} and ${MAX_TOPUP_ETB.toLocaleString("en-US")} ETB.`)
  }
  try {
    const intent = await createPaymentIntent({
      provider: "chapa",
      reference: `wt-${randomUUID()}`,
      userId: auth.user.id,
      amountEtb,
      purpose: "wallet_topup",
      customer: { email: auth.user.email, name: auth.user.name, phone: auth.user.phone ?? null },
      origin: requestOrigin(request),
    })
    return NextResponse.json({ intent }, { status: 201 })
  } catch (error) {
    if (error instanceof PaymentBlockedError) {
      return NextResponse.json({ error: error.message, missingEnv: error.missingEnv, blocked: true }, { status: 503 })
    }
    if (error instanceof PaymentCheckoutError) {
      return NextResponse.json({ error: error.message }, { status: 502 })
    }
    return apiError(error instanceof Error ? error.message : "Unable to start the top-up.")
  }
}
