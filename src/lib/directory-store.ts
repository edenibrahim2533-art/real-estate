import { and, eq } from "drizzle-orm"
import { db } from "@/lib/db"
import * as tables from "@/lib/db/schema"
import { listAgentAssignments, listProperties, type Property } from "@/lib/data-store"

/**
 * Public agent directory backed by the live database. Only KYC-verified agent accounts are
 * published, and their listing count comes from published properties they represent
 * (listing-agent record or an owner-consented active assignment).
 */

export interface PublicAgent {
  id: string
  name: string
  agency: string
  phone: string
  email: string
  avatar: string
  listingCount: number
  neighborhoods: string[]
  areas: string[]
  status: string
  verified: boolean
  since: string
}

export interface PublicAgentProfile extends PublicAgent {
  listings: Property[]
}

async function loadDirectory(): Promise<{ agents: PublicAgent[]; propertiesByAgent: Map<string, Property[]> }> {
  const [agentRows, availabilityRows, properties, assignments] = await Promise.all([
    db
      .select()
      .from(tables.users)
      .where(and(eq(tables.users.role, "agent"), eq(tables.users.kycStatus, "verified"))),
    db.select().from(tables.agentAvailability),
    listProperties({ status: "published" }),
    listAgentAssignments({ status: "active" }),
  ])

  const availabilityByUser = new Map(availabilityRows.map((row) => [row.userId, row]))
  const assignedByAgent = new Map<string, Set<string>>()
  for (const assignment of assignments) {
    const set = assignedByAgent.get(assignment.agentUserId) ?? new Set<string>()
    set.add(assignment.propertyId)
    assignedByAgent.set(assignment.agentUserId, set)
  }

  const propertiesByAgent = new Map<string, Property[]>()
  const agents: PublicAgent[] = agentRows.map((row) => {
    const assigned = assignedByAgent.get(row.id) ?? new Set<string>()
    const own = properties.filter(
      (property) =>
        property.agent?.id === row.id ||
        property.agent?.email?.toLowerCase() === row.email.toLowerCase() ||
        assigned.has(property.id),
    )
    propertiesByAgent.set(row.id, own)
    const availability = availabilityByUser.get(row.id)
    const areas = availability?.areas ?? []
    const neighborhoods = Array.from(
      new Set(own.map((property) => property.location?.subcity || property.location?.city || "").filter(Boolean)),
    )
    return {
      id: row.id,
      name: row.name,
      agency: row.agency || "Independent agent",
      phone: row.phone ?? "",
      email: row.email,
      avatar: "/images/avatar-agent.png",
      listingCount: own.length,
      neighborhoods: neighborhoods.length > 0 ? neighborhoods : areas,
      areas,
      status: availability?.status ?? "offline",
      verified: true,
      since: row.createdAt,
    }
  })

  agents.sort((a, b) => b.listingCount - a.listingCount || a.name.localeCompare(b.name))
  return { agents, propertiesByAgent }
}

export async function listPublicAgents(): Promise<PublicAgent[]> {
  return (await loadDirectory()).agents
}

export async function getPublicAgent(id: string): Promise<PublicAgentProfile | undefined> {
  const { agents, propertiesByAgent } = await loadDirectory()
  const agent = agents.find((item) => item.id === id)
  if (!agent) return undefined
  return { ...agent, listings: propertiesByAgent.get(agent.id) ?? [] }
}
