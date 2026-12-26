import type { ReactNode } from "react"
import { requireRole } from "@/lib/auth"

export default async function TenantLayout({ children }: { children: ReactNode }) {
  await requireRole(["buyer", "admin"], "/tenant")
  return children
}
