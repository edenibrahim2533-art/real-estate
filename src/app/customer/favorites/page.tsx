import type { Metadata } from "next"
import Link from "next/link"
import { Bell, Heart, Search } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { FavoritesCarousel } from "@/components/ee/favorites-carousel"
import { Metric, Panel, Pill } from "@/components/ee/ui"
import { customerFavorites, customerSavedSearches } from "@/lib/customer-data"

export const metadata: Metadata = {
  title: "Favorites | EthioEstate Customer Portal",
  description: "Your shortlisted homes, saved searches and price alerts in one place.",
}

export default function CustomerFavoritesPage() {
  return (
    <PortalShell portal="customer">
      <PageHeader
        actions={
          <Link className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-[13px] font-bold text-cream" href="/search">
            <Search className="h-4 w-4" /> Find more homes
          </Link>
        }
        description="Homes you have saved, searches you follow and the alerts that tell you when something changes."
        portal="customer"
        title="Favorites"
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <Metric icon={<Heart className="h-5 w-5" />} label="Saved properties" tone="red" value="12" />
        <Metric icon={<Search className="h-5 w-5" />} label="Saved searches" tone="green" value={customerSavedSearches.length} />
        <Metric icon={<Bell className="h-5 w-5" />} label="Active price alerts" tone="gold" value="4" />
      </div>

      <Panel className="mt-5" title="Shortlisted Properties">
        <FavoritesCarousel items={customerFavorites} />
        <p className="mt-4 text-[12px] text-muted">
          Open any home to compare it, message the agent or schedule a viewing. Favorites also sync with the public{" "}
          <Link className="font-semibold text-primary underline" href="/saved">saved page</Link>.
        </p>
      </Panel>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Panel bodyClassName="p-0" title="Saved Searches">
          <ul className="divide-y divide-line">
            {customerSavedSearches.map((search) => (
              <li className="flex flex-wrap items-center gap-3 p-4" key={search.name}>
                <div className="min-w-[200px] flex-1">
                  <p className="text-[13px] font-bold">{search.name}</p>
                  <p className="text-[11.5px] text-muted">{search.meta}</p>
                  <p className="text-[11.5px] text-muted">{search.updates}</p>
                </div>
                <Pill tone={search.active ? "green" : "grey"}>{search.active ? "Alerts on" : "Paused"}</Pill>
                <button className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-[12px] font-semibold hover:border-primary/40" type="button">
                  {search.active ? "Pause" : "Resume"}
                </button>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Price Alerts">
          <ul className="space-y-2.5 text-[12.5px]">
            <li className="flex items-center justify-between gap-3 rounded-xl border border-line px-3 py-2">
              <span>Bole apartments under ETB 20M</span>
              <Pill tone="green">On</Pill>
            </li>
            <li className="flex items-center justify-between gap-3 rounded-xl border border-line px-3 py-2">
              <span>Villas in Ayat · price drops</span>
              <Pill tone="green">On</Pill>
            </li>
            <li className="flex items-center justify-between gap-3 rounded-xl border border-line px-3 py-2">
              <span>Off-plan launches in Addis</span>
              <Pill tone="gold">Weekly digest</Pill>
            </li>
          </ul>
          <Link className="mt-3 inline-flex h-10 w-full items-center justify-center rounded-xl border border-line text-[12px] font-semibold" href="/customer/notifications">
            Manage notification settings
          </Link>
        </Panel>
      </div>
    </PortalShell>
  )
}
