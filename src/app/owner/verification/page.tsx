import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { KycPanel } from "@/components/live/account-panels"

export const metadata: Metadata = {
  title: "KYC & Verification | EthioEstate Owner Portal",
  description: "Submit identity documents for verification and track moderator decisions.",
}

export default function OwnerVerificationPage() {
  return (
    <PortalShell portal="owner">
      <PageHeader
        description="Verified owners earn a trust badge on every listing. Upload a national ID, passport or resident ID for moderator review."
        portal="owner"
        title="KYC & Verification"
      />
      <KycPanel />
    </PortalShell>
  )
}
