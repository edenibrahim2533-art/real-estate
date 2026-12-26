import type { Metadata } from "next"
import { AgenciesIndex } from "@/components/ee/agencies-index"

export const metadata: Metadata = {
  title: "Real estate agencies in Ethiopia | EthioEstate",
  description:
    "Browse verified real estate agencies on EthioEstate: their teams, listings, service areas and client ratings.",
}

export default function AgenciesPage() {
  return <AgenciesIndex />
}
