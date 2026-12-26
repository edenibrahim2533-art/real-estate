import { NextResponse } from "next/server"
import { apiError, requireApiUser } from "@/lib/api-helpers"
import {
  CREDENTIALS_KEY_ENV,
  CredentialVaultLockedError,
  deleteProviderCredentials,
  saveProviderCredentials,
  vaultAvailable,
} from "@/lib/payment-credentials"
import { getProvider, providerEnvNames, validateCredentialValue } from "@/lib/payment-providers"
import { listProviderStatuses } from "@/lib/payments"

const readBody = async (request: Request): Promise<Record<string, unknown> | null> => {
  const body = await request.json().catch(() => null)
  return body && typeof body === "object" && !Array.isArray(body) ? (body as Record<string, unknown>) : null
}

const vaultSummary = () => ({ available: vaultAvailable(), keyEnv: CREDENTIALS_KEY_ENV })

export async function PUT(request: Request) {
  const auth = await requireApiUser(request, ["admin"])
  if (auth.response) return auth.response

  const body = await readBody(request)
  if (!body) return apiError("Invalid request body.")
  const provider = getProvider(typeof body.provider === "string" ? body.provider : "")
  if (!provider) return apiError("Choose a supported payment provider.")

  const submitted = body.values
  if (!submitted || typeof submitted !== "object" || Array.isArray(submitted)) {
    return apiError("Enter the gateway credentials to save.")
  }

  const fieldsByEnv = new Map(provider.fields.map((field) => [field.env, field]))
  const entries: Array<{ field: (typeof provider.fields)[number]; value: string }> = []
  for (const [env, raw] of Object.entries(submitted as Record<string, unknown>)) {
    const field = fieldsByEnv.get(env)
    if (!field) return apiError(`${provider.name} does not accept that credential field.`)
    if (typeof raw === "string" && raw.trim() === "") continue
    const result = validateCredentialValue(field, raw)
    if ("error" in result) return apiError(result.error)
    entries.push({ field, value: result.value })
  }
  if (entries.length === 0) return apiError("Enter at least one credential value to save.")

  try {
    await saveProviderCredentials(provider, entries, auth.user)
  } catch (error) {
    if (error instanceof CredentialVaultLockedError) {
      return NextResponse.json({ error: error.message, locked: true }, { status: 503 })
    }
    return apiError(error instanceof Error ? error.message : "Unable to save the credentials.", 500)
  }

  return NextResponse.json({ providers: await listProviderStatuses(), vault: vaultSummary() })
}

export async function DELETE(request: Request) {
  const auth = await requireApiUser(request, ["admin"])
  if (auth.response) return auth.response

  const body = await readBody(request)
  if (!body) return apiError("Invalid request body.")
  const provider = getProvider(typeof body.provider === "string" ? body.provider : "")
  if (!provider) return apiError("Choose a supported payment provider.")

  const env = typeof body.env === "string" && body.env ? body.env : undefined
  if (env && !providerEnvNames(provider).includes(env)) {
    return apiError(`${provider.name} does not use that credential field.`)
  }

  try {
    const removed = await deleteProviderCredentials(provider.id, env, auth.user)
    if (removed === 0) return apiError("No stored credential matched that request.", 404)
  } catch (error) {
    return apiError(error instanceof Error ? error.message : "Unable to remove the credential.", 500)
  }

  return NextResponse.json({ providers: await listProviderStatuses(), vault: vaultSummary() })
}
