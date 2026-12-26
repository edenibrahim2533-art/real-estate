/**
 * Base URL helpers for building absolute callback and return URLs on payment gateways.
 * Kept dependency-free so they can be unit tested without a database.
 */

export function normalizeOrigin(value: string | null | undefined): string | null {
  if (!value) return null
  try {
    const url = new URL(value.trim())
    if (url.protocol !== "http:" && url.protocol !== "https:") return null
    if (url.username || url.password) return null
    return url.origin
  } catch {
    return null
  }
}

function firstHeaderValue(value: string | null): string {
  return (value ?? "").split(",")[0]?.trim() ?? ""
}

/**
 * Resolves the public origin that saw the current request. Proxy headers come first so
 * previews and deployments behind a proxy build URLs on the host the browser actually used,
 * then the Host header, then the request URL itself.
 */
export function requestOrigin(request: Request): string {
  const host = firstHeaderValue(request.headers.get("x-forwarded-host")) || firstHeaderValue(request.headers.get("host"))
  if (host) {
    const isLocal = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(host)
    const forwardedProto = firstHeaderValue(request.headers.get("x-forwarded-proto")).toLowerCase()
    const proto = forwardedProto === "http" || forwardedProto === "https" ? forwardedProto : isLocal ? "http" : "https"
    const origin = normalizeOrigin(`${proto}://${host}`)
    if (origin) return origin
  }
  return normalizeOrigin(request.url) ?? ""
}
