import { NextResponse } from "next/server"
import { listUsers, userFromRequest } from "@/lib/data-store"

/** Registered agents and developers that owners can assign or agents can partner with. */
export async function GET(request: Request) {
  const user = await userFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const users = await listUsers()
  const agents = users
    .filter((candidate) => candidate.role === "agent" || candidate.role === "developer")
    .map((candidate) => ({
      id: candidate.id,
      name: candidate.name,
      agency: candidate.agency ?? null,
      role: candidate.role,
    }))
  return NextResponse.json({ agents })
}
