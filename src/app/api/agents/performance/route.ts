import { NextResponse } from "next/server"
import { requireApiUser } from "@/lib/api-helpers"
import { getAgentPerformance, listAgentPerformance } from "@/lib/agent-ops-store"
import { listUsers } from "@/lib/data-store"

export async function GET(request: Request) {
  const auth = await requireApiUser(request)
  if (auth.response) return auth.response
  if (auth.user.role === "admin" && new URL(request.url).searchParams.get("all") === "1") {
    const agents = (await listUsers()).filter((user) => user.role === "agent")
    const performance = await listAgentPerformance(agents.map((agent) => agent.id))
    return NextResponse.json({
      performance: performance.map((item) => ({
        ...item,
        name: agents.find((agent) => agent.id === item.agentUserId)?.name ?? "Agent",
      })),
    })
  }
  const performance = await getAgentPerformance(auth.user.id)
  return NextResponse.json({ performance })
}
