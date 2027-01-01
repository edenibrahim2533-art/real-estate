import { NextResponse } from "next/server"
import { userFromRequest } from "@/lib/data-store"
import { listPublicAgents } from "@/lib/directory-store"

/** Directory of verified agents, for signed-in users only. */
export async function GET(request: Request) {
  if (!(await userFromRequest(request))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const agents = await listPublicAgents()
  return NextResponse.json(
    agents.map((agent) => ({
      id: agent.id,
      name: agent.name,
      agency: agent.agency,
      avatar: agent.avatar,
      verified: agent.verified,
      listingCount: agent.listingCount,
      areas: agent.areas,
    })),
  )
}
