import { redirect } from "next/navigation"
import { getSessionUser } from "@/lib/auth"
import type { UserRecord } from "@/lib/data-store"

/** Only allow same-site absolute paths after login, never open redirects. */
export function safeNextPath(value: string | null | undefined): string {
  if (!value) return "/"
  const trimmed = value.trim()
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return "/"
  return trimmed
}

/** Build a query string from page search params so a search survives the login redirect. */
export function queryStringFrom(params: Record<string, string | string[] | undefined>): string {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (Array.isArray(value)) {
      for (const item of value) if (item) search.append(key, item)
    } else if (typeof value === "string" && value) {
      search.set(key, value)
    }
  }
  const text = search.toString()
  return text ? `?${text}` : ""
}

export function loginRedirectPath(nextPath: string): string {
  return `/login?next=${encodeURIComponent(safeNextPath(nextPath))}`
}

/**
 * Server guard for marketplace pages that show real property data.
 * Visitors without a session go to the login page and come back to the same URL.
 */
export async function requireListingAccess(nextPath: string): Promise<UserRecord> {
  const user = await getSessionUser()
  if (!user) redirect(loginRedirectPath(nextPath))
  return user
}
