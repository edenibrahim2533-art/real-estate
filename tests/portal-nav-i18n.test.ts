import { describe, expect, it } from "vitest"
import en from "@/locales/en.json"
import am from "@/locales/am.json"
import { PORTAL_LABELS, PORTAL_NAV, navKey, type NavGroup } from "@/lib/portal-nav"

const labels = new Set<string>()
for (const key of Object.keys(PORTAL_LABELS) as Array<keyof typeof PORTAL_LABELS>) {
  labels.add(PORTAL_LABELS[key])
}
for (const groups of Object.values(PORTAL_NAV) as NavGroup[][]) {
  for (const group of groups) {
    labels.add(group.label)
    for (const item of group.items) {
      labels.add(item.label)
      if ("children" in item) item.children.forEach((child) => labels.add(child.label))
    }
  }
}
for (const extra of [
  "Verified Owner",
  "Professional",
  "Super Admin",
  "SuperAgent",
  "Verified Buyer",
  "Active Lease",
  "Verified",
  "Verified Agent",
  "Platform Admin",
  "Agency Account",
  "Customer Account",
  "Tenant",
  "Developer",
]) {
  labels.add(extra)
}

describe("portal chrome translations", () => {
  it("has an English and Amharic entry for every portal navigation label", () => {
    const missing = [...labels].filter((label) => {
      const key = navKey(label)
      return !(key in en) || !(key in am) || (am as Record<string, string>)[key].trim() === ""
    })
    expect(missing).toEqual([])
  })

  it("keeps the portal shell promo and chrome keys bilingual", () => {
    const keys = [
      "portalPromoOwnerTitle",
      "portalPromoOwnerBody",
      "portalPromoOwnerCta",
      "portalPromoAgentTitle",
      "portalPromoAgentBody",
      "portalPromoAgentCta",
      "portalPromoAdminTitle",
      "portalPromoAdminBody",
      "portalPromoAdminCta",
      "portalPromoAgencyTitle",
      "portalPromoAgencyBody",
      "portalPromoAgencyCta",
      "portalPromoCustomerTitle",
      "portalPromoCustomerBody",
      "portalPromoCustomerCta",
      "portalBackToMarketplace",
      "portalBackTo",
      "portalNavigationAria",
      "portalCurrencyAria",
      "offlineTitle",
      "offlineBody",
      "offlineTryAgain",
      "nativeOfflineToast",
      "nativeOnlineToast",
    ]
    const missing = keys.filter((key) => !(key in am) || (am as Record<string, string>)[key].trim() === "")
    expect(missing).toEqual([])
  })
})
