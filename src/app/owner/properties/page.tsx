import type { Metadata } from "next"
import Link from "next/link"
import { Plus } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { MyListingsPanel } from "@/components/live/portal-panels"

export const metadata: Metadata = {
  title: "Property Management | EthioEstate Owner Portal",
  description: "Manage every listing in your portfolio: moderation status, freshness, availability checks and edits.",
}

export default function OwnerPropertiesPage() {
  return (
    <PortalShell portal="owner">
      <PageHeader
        actions={
          <Link
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-[13px] font-bold text-cream transition hover:bg-deep"
            href="/owner/add-property"
          >
            <Plus className="h-4 w-4" /> Add Property
          </Link>
        }
        description="Every listing in your portfolio, read live from the property API. Confirm availability every 14 days to keep a listing live."
        portal="owner"
        title="Property Management"
      />
      <MyListingsPanel mode="owner" />
    </PortalShell>
  )
}
