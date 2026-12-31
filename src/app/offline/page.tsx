import type { Metadata } from "next"
import { OfflineContent } from "@/components/ee/offline-content"

export const metadata: Metadata = {
  title: "You're offline | EthioEstate",
  description:
    "EthioEstate works with a low-bandwidth connection and keeps recently viewed listings available offline.",
}

export default function OfflinePage() {
  return <OfflineContent />
}
