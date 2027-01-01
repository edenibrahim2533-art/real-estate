import { NextResponse } from "next/server"
import { listPublicAgents } from "@/lib/directory-store"

/** Public directory of verified agents, read from the database. */
export async function GET() {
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
