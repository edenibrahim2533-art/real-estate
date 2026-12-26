import { NextResponse } from "next/server"
import { apiError, requireApiUser } from "@/lib/api-helpers"
import { requestOrigin } from "@/lib/app-origin"
import { CREDENTIALS_KEY_ENV, vaultAvailable } from "@/lib/payment-credentials"
import {
  createPaymentIntent,
  listPaymentIntents,
  listProviderStatuses,
  PaymentBlockedError,
  PaymentCheckoutError,
} from "@/lib/payments"

/** Gateway references double as Chapa tx_ref values, so keep them URL- and header-safe. */
const REFERENCE_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{2,59}$/

export async function GET(request: Request) {
  const auth = await requireApiUser(request)
  if (auth.response) return auth.response
  const isAdmin = auth.user.role === "admin"
  const intents = isAdmin ? await listPaymentIntents() : await listPaymentIntents(auth.user.id)
  const providers = await listProviderStatuses()
  return NextResponse.json({
    providers: isAdmin
      ? providers
      : providers.map(({ id, name, configured, checkoutReady }) => ({ id, name, configured, checkoutReady })),
    vault: isAdmin ? { available: vaultAvailable(), keyEnv: CREDENTIALS_KEY_ENV } : undefined,
    intents,
  })
}

export async function POST(request: Request) {
  const auth = await requireApiUser(request)
  if (auth.response) return auth.response
  const body = await request.json().catch(() => null)
  if (!body || typeof body !== "object") return apiError("Invalid request body.")
  const provider = typeof body.provider === "string" ? body.provider : ""
  const reference = typeof body.reference === "string" ? body.reference.trim() : ""
  const amountEtb = Number(body.amountEtb)
  if (!REFERENCE_PATTERN.test(reference)) {
    return apiError("Reference must be 3-60 characters using letters, numbers, dots, dashes, underscores or colons.")
  }
  if (!Number.isFinite(amountEtb) || amountEtb <= 0) return apiError("Enter a valid amount in ETB.")
  try {
    const intent = await createPaymentIntent({
      provider,
      reference,
      userId: auth.user.id,
      amountEtb,
      customer: { email: auth.user.email, name: auth.user.name, phone: auth.user.phone ?? null },
      origin: requestOrigin(request),
    })
    if (intent.status === "blocked") {
      return NextResponse.json(
        { error: "This payment is blocked because the provider is not connected yet.", blocked: true, intent },
        { status: 503 },
      )
    }
    if (intent.status === "failed") {
      return NextResponse.json({ error: "This payment attempt failed. Start a new payment to try again.", intent }, { status: 409 })
    }
    if (intent.provider === "chapa" && intent.status === "pending" && !intent.checkoutUrl) {
      return NextResponse.json({ error: "Chapa did not return a checkout link for this payment.", intent }, { status: 502 })
    }
    return NextResponse.json({ intent }, { status: 201 })
  } catch (error) {
    if (error instanceof PaymentBlockedError) {
      return NextResponse.json({ error: error.message, missingEnv: error.missingEnv, blocked: true }, { status: 503 })
    }
    if (error instanceof PaymentCheckoutError) {
      return NextResponse.json({ error: error.message }, { status: 502 })
    }
    return apiError(error instanceof Error ? error.message : "Unable to start the payment.")
  }
}
