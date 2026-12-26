import { syncChapaPayment } from "@/lib/payments"
import { clientKey, rateLimit } from "@/lib/rate-limit"

async function readReference(request: Request): Promise<string> {
  const params = new URL(request.url).searchParams
  const fromQuery = params.get("trx_ref") ?? params.get("tx_ref") ?? params.get("reference")
  if (fromQuery?.trim()) return fromQuery.trim().slice(0, 80)
  // Chapa calls callback_url with a JSON payload on a GET request; read it when the query is empty.
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
  const candidate = body?.trx_ref ?? body?.tx_ref ?? body?.reference
  return typeof candidate === "string" ? candidate.trim().slice(0, 80) : ""
}

/**
 * Chapa's server-to-server callback_url. The query string is only a hint: the payment state
 * always comes from Chapa's verify endpoint inside syncChapaPayment.
 */
export async function GET(request: Request) {
  const limit = rateLimit(`chapa-callback:${clientKey(request)}`, 60, 5 * 60 * 1000)
  if (!limit.ok) return new Response("too many requests", { status: 429 })
  try {
    const reference = await readReference(request)
    if (reference) await syncChapaPayment(reference)
  } catch (error) {
    console.error("[payments] chapa callback failed", error)
    return new Response("callback error", { status: 500 })
  }
  return new Response("ok", { status: 200, headers: { "Cache-Control": "no-store" } })
}
