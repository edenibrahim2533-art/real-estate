import type { NextResponse } from "next/server"
import { SESSION_COOKIE } from "@/lib/data-store"

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30

/**
 * Session cookies are Secure on HTTPS. Local QA shells (Android emulator on http://10.0.2.2)
 * are not a secure origin, so the browser would drop a Secure cookie there.
 * The flag follows the actual request protocol; HTTPS deployments always get Secure.
 */
function requestIsHttps(request?: Request): boolean {
  if (!request) return process.env.NODE_ENV === "production"
  const forwarded = request.headers.get("x-forwarded-proto")
  if (forwarded) return forwarded.split(",")[0].trim().toLowerCase() === "https"
  try {
    return new URL(request.url).protocol === "https:"
  } catch {
    return process.env.NODE_ENV === "production"
  }
}

export function setSessionCookie(response: NextResponse, token: string, request?: Request) {
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: requestIsHttps(request),
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  })
}

export function clearSessionCookie(response: NextResponse, request?: Request) {
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: requestIsHttps(request),
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  })
}
