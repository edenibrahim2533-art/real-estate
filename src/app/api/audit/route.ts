import { NextResponse } from "next/server"
import { listAuditLogs, userFromRequest, verifyAuditChain } from "@/lib/data-store"

export async function GET(request: Request) {
  const user = await userFromRequest(request)
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const logs = await listAuditLogs(200)
  const chain = await verifyAuditChain()
  return NextResponse.json({ logs, chain })
}
