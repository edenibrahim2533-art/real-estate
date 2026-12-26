import type { Metadata } from "next"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { ReferralsPanel } from "@/components/live/ops-panels"

export const metadata: Metadata = {
  title: "Referrals | EthioEstate Agent Workspace",
  description: "Generate referral codes and track clicks, sign-ups and closed deals.",
}

export default function AgentReferralsPage() {
  return (
    <PortalShell portal="agent">
      <PageHeader description="Share referral codes/links and see clicks, sign-ups and deals attributed to each campaign." portal="agent" title="Referrals" />
      <ReferralsPanel />
    </PortalShell>
  )
}
