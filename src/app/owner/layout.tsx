import type { ReactNode } from "react"
import { requireRole } from "@/lib/auth"

export default async function OwnerLayout({ children }: { children: ReactNode }) {
  await requireRole(["owner", "developer", "admin"], "/owner")
  return children
}
