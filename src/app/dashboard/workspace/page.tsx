import type { Metadata } from "next"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { DashboardClient } from "@/components/dashboard/dashboard-client"

export const metadata: Metadata = {
  title: "Workspace Dashboard | EthioEstate",
  description:
    "Manage listings, moderation, KYC reviews, inquiries, viewings, projects and audit history on EthioEstate.",
}

export default function WorkspaceDashboardPage() {
  return (
    <>
      <SiteHeader />
      <DashboardClient />
      <SiteFooter />
    </>
  )
}
