import type { ReactNode } from "react"
import { requireUser } from "@/lib/auth"

export default async function CustomerLayout({ children }: { children: ReactNode }) {
  await requireUser("/customer")
  return children
}
