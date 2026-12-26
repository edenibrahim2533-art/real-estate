import { NextResponse } from "next/server"
import { userFromRequest, type UserRecord } from "@/lib/data-store"

export type Role = UserRecord["role"]

export function apiError(message: string, status = 400): NextResponse {
  return NextResponse.json({ error: message }, { status })
}

/** Returns the authenticated user when their role is allowed, otherwise a ready-made error response. */
export async function requireApiUser(
  request: Request,
  roles?: Role[],
): Promise<{ user: UserRecord; response?: undefined } | { user?: undefined; response: NextResponse }> {
  const user = await userFromRequest(request)
  if (!user) return { response: apiError("Unauthorized", 401) }
  if (roles && roles.length && !roles.includes(user.role)) return { response: apiError("Forbidden", 403) }
  return { user }
}

export function isAdmin(user: UserRecord): boolean {
  return user.role === "admin"
}
