import type { ReactNode } from "react"
import { requireRole } from "@/lib/auth"

export default async function AgentLayout({ children }: { children: ReactNode }) {
  await requireRole(["agent", "admin"], "/agent")
  return children
}
