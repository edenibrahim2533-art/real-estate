import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { SESSION_COOKIE, userFromToken, type User, type UserRecord } from "@/lib/data-store"

export async function getSessionUser(): Promise<UserRecord | undefined> {
  const cookieStore = await cookies()
  return await userFromToken(cookieStore.get(SESSION_COOKIE)?.value)
}

export async function requireUser(nextPath: string): Promise<UserRecord> {
  const user = await getSessionUser()
  if (!user) redirect(`/login?next=${encodeURIComponent(nextPath)}`)
  return user
}

export async function requireRole(roles: User["role"][], nextPath: string): Promise<UserRecord> {
  const user = await requireUser(nextPath)
  if (!roles.includes(user.role)) redirect("/dashboard")
  return user
}
