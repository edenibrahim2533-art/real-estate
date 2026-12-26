import type { ReactNode } from "react"
import { requireRole } from "@/lib/auth"

export default async function AgencyLayout({ children }: { children: ReactNode }) {
  await requireRole(["agent", "admin"], "/agency")
  return children
}
