import { NextResponse } from "next/server"
import { listUsers, publicUser, userFromRequest, type User } from "@/lib/data-store"

const ROLES: User["role"][] = ["buyer", "owner", "agent", "developer", "admin"]

/** Admin directory of registered accounts (no credentials or MFA material is exposed). */
export async function GET(request: Request) {
  const user = await userFromRequest(request)
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  if (user.role !== "admin") {
    return NextResponse.json({ error: "Only moderators can view the user directory." }, { status: 403 })
  }

  const url = new URL(request.url)
  const role = url.searchParams.get("role")
  const query = (url.searchParams.get("q") ?? "").trim().toLowerCase()

  const users = await listUsers()
  const rows = users
    .map((record) => ({
      ...publicUser(record),
      mfaEnabled: Boolean(record.mfaEnabled),
    }))
    .filter((candidate) => {
      if (role && role !== "all" && candidate.role !== role) return false
      if (query && !`${candidate.name} ${candidate.email} ${candidate.phone ?? ""} ${candidate.agency ?? ""}`.toLowerCase().includes(query)) {
        return false
      }
      return true
    })

  return NextResponse.json({
    users: rows,
    counts: ROLES.reduce<Record<string, number>>((acc, key) => {
      acc[key] = users.filter((candidate) => candidate.role === key).length
      return acc
    }, {}),
  })
}
