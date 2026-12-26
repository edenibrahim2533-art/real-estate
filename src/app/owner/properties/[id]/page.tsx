import type { Metadata } from "next"
import Link from "next/link"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { PropertyDetailPanel } from "@/components/live/portal-panels"

export const metadata: Metadata = {
  title: "Listing Details | EthioEstate Owner Portal",
  description: "Review a listing's moderation status, freshness and availability confirmation.",
}

export default async function OwnerPropertyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return (
    <PortalShell portal="owner">
      <PageHeader
        actions={
          <Link
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-card px-4 text-[13px] font-bold text-foreground transition hover:border-primary/40"
            href="/owner/properties"
          >
            Back to listings
          </Link>
        }
        description="Moderation status, availability freshness and the actions available for this listing."
        portal="owner"
        title="Listing Details"
      />
      <PropertyDetailPanel id={decodeURIComponent(id)} />
    </PortalShell>
  )
}
