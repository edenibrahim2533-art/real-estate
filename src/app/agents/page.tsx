import type { Metadata } from "next"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { AgentsDirectory } from "@/components/ee/agents-directory"

export const metadata: Metadata = {
  title: "Agents & Agencies | EthioEstate",
  description:
    "Meet KYC-verified real estate agents and agencies listing homes, apartments, villas and commercial property across Ethiopia.",
}

export default function AgentsPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8">
        <AgentsDirectory />
      </main>
      <SiteFooter />
    </>
  )
}
