import { NextResponse } from "next/server"
import { apiError, requireApiUser } from "@/lib/api-helpers"
import { CREDENTIALS_KEY_ENV, vaultAvailable } from "@/lib/payment-credentials"
import { createPaymentIntent, listPaymentIntents, listProviderStatuses, PaymentBlockedError } from "@/lib/payments"

export async function GET(request: Request) {
  const auth = await requireApiUser(request)
  if (auth.response) return auth.response
  const isAdmin = auth.user.role === "admin"
  const intents = isAdmin ? await listPaymentIntents() : await listPaymentIntents(auth.user.id)
  const providers = await listProviderStatuses()
  return NextResponse.json({
    providers: isAdmin
      ? providers
      : providers.map(({ id, name, configured }) => ({ id, name, configured })),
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
  const reference = typeof body.reference === "string" ? body.reference.trim().slice(0, 80) : ""
  const amountEtb = Number(body.amountEtb)
  if (!reference) return apiError("A payment reference is required.")
  if (!Number.isFinite(amountEtb) || amountEtb <= 0) return apiError("Enter a valid amount in ETB.")
  try {
    const intent = await createPaymentIntent({ provider, reference, userId: auth.user.id, amountEtb })
    return NextResponse.json({ intent }, { status: 201 })
  } catch (error) {
    if (error instanceof PaymentBlockedError) {
      return NextResponse.json({ error: error.message, missingEnv: error.missingEnv, blocked: true }, { status: 503 })
    }
    return apiError(error instanceof Error ? error.message : "Unable to start the payment.")
  }
}
