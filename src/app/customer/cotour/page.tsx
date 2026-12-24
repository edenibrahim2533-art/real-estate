import type { Metadata } from "next"
import Link from "next/link"
import { MessageSquare, Phone, Video } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Avatar, Panel, Pill } from "@/components/ee/ui"
import { IMG } from "@/lib/ee-data"

export const metadata: Metadata = {
  title: "Live Video Co-Touring | EthioEstate Customer Portal",
  description: "Tour a property live with a verified agent, ask questions in real time and request a viewing.",
}

export default function CustomerCotourPage() {
  return (
    <PortalShell portal="customer">
      <PageHeader
        description="Join a live video walk-through with a verified agent when you cannot visit in person. Recordings stay available for 7 days after the tour."
        portal="customer"
        title="Live Video Co-Touring"
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Panel title="Live Session" action={<Pill tone="red">● Live</Pill>}>
          <div className="relative overflow-hidden rounded-xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt="Live video co-tour with an agent" className="h-72 w-full object-cover sm:h-96" src={IMG.interior} />
            <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-md bg-danger px-2 py-0.5 text-[10.5px] font-bold text-white">
              ● LIVE
            </span>
            <div className="absolute right-3 top-3 flex flex-col gap-2">
              <Avatar alt="Agent" size={34} src={IMG.avatarOwner} ring />
              <Avatar alt="Agent" size={34} src={IMG.avatarAgent} ring />
            </div>
            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
              {[Phone, Video, MessageSquare].map((Icon, index) => (
                <span className={`grid h-9 w-9 place-items-center rounded-full ${index === 2 ? "bg-danger text-white" : "bg-black/60 text-white"}`} key={index}>
                  <Icon className="h-4 w-4" />
                </span>
              ))}
            </div>
          </div>
          <p className="mt-3 text-[12px] leading-5 text-muted">
            Luxury Apartment · Kazanchis, Addis Ababa. Hosted by Mekdes T. The agent can highlight rooms, show the floor plan
            and share pricing live.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link className="inline-flex h-10 items-center rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream" href="/messages">
              Join the tour
            </Link>
            <Link className="inline-flex h-10 items-center rounded-xl border border-line px-4 text-[12.5px] font-semibold" href="/customer/viewings">
              Schedule a viewing
            </Link>
          </div>
        </Panel>

        <div className="space-y-5">
          <Panel title="What you can do in a co-tour">
            <ul className="space-y-2 text-[12.5px] text-foreground/80">
              {[
                "Ask the agent to open cupboards, balconies and parking areas",
                "Compare two rooms or units side by side",
                "See the verified floor plan and measurements",
                "Book an in-person viewing before leaving the call",
              ].map((item) => (
                <li className="flex gap-2" key={item}>
                  <span className="text-ok">✓</span> {item}
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Past co-tours">
            <ul className="divide-y divide-line text-[12.5px]">
              <li className="py-2.5">
                <p className="font-bold">3 Bedroom Apartment · Bole</p>
                <p className="text-[11.5px] text-muted">Agent Mekdes T. · Dec 18, 2026 · Recording available</p>
              </li>
              <li className="py-2.5">
                <p className="font-bold">Off-plan Unit A-504 · EthioTower</p>
                <p className="text-[11.5px] text-muted">Agent Meri S. · Dec 11, 2026 · Recording available</p>
              </li>
            </ul>
          </Panel>
        </div>
      </div>
    </PortalShell>
  )
}
