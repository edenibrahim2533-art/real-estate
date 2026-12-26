interface Bucket {
  count: number
  resetAt: number
}

const globalForLimit = globalThis as typeof globalThis & {
  __ethioEstateRateLimit?: Map<string, Bucket>
}

const buckets = globalForLimit.__ethioEstateRateLimit ?? (globalForLimit.__ethioEstateRateLimit = new Map<string, Bucket>())

export interface RateLimitResult {
  ok: boolean
  remaining: number
  retryAfterSec: number
}

/** Fixed-window limiter backed by process memory — enough for a single Node server. */
export function rateLimit(key: string, limit: number, windowMs: number, now = Date.now()): RateLimitResult {
  const existing = buckets.get(key)
  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return { ok: true, remaining: limit - 1, retryAfterSec: 0 }
  }
  existing.count += 1
  if (existing.count > limit) {
    return { ok: false, remaining: 0, retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)) }
  }
  return { ok: true, remaining: limit - existing.count, retryAfterSec: 0 }
}

export function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")
  if (forwarded) return forwarded.split(",")[0].trim()
  return request.headers.get("x-real-ip") ?? "local"
}

export function resetRateLimits(): void {
  buckets.clear()
}
