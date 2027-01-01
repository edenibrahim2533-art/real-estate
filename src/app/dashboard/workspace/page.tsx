import type { Metadata } from "next"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { DashboardClient } from "@/components/dashboard/dashboard-client"
import { requireUser } from "@/lib/auth"

export const metadata: Metadata = {
  title: "Workspace Dashboard | EthioEstate",
  description:
    "Manage listings, moderation, KYC reviews, inquiries, viewings, projects and audit history on EthioEstate.",
}

export default async function WorkspaceDashboardPage() {
  await requireUser("/dashboard/workspace")
  return (
    <>
      <SiteHeader />
      <DashboardClient />
      <SiteFooter />
    </>
  )
}
