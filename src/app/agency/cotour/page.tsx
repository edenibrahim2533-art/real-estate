import type { Metadata } from "next"
import Link from "next/link"
import { MessageSquare, Phone, Video } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Panel, Pill } from "@/components/ee/ui"
import { IMG } from "@/lib/ee-data"

export const metadata: Metadata = {
  title: "Live Co-Touring | EthioEstate Agency Workspace",
  description: "Host live property tours with clients, walk through rooms in real time and share listings.",
}

const upcoming = [
  { time: "Today · 2:30 PM", client: "Tigist M.", property: "3 Bedroom Apartment · Bole", agent: "Mekdes T." },
  { time: "Tomorrow · 11:00 AM", client: "Henok D.", property: "Luxury Villa · Gelan", agent: "Bereket T." },
  { time: "Dec 27 · 4:00 PM", client: "Meklam A.", property: "Office Space · Kazanchis", agent: "Samuel T." },
]

export default function AgencyCotourPage() {
  return (
    <PortalShell portal="agency">
      <PageHeader
        description="Show properties to clients in real time from your phone. Rooms, floor plan and pricing sync live for everyone in the session."
        portal="agency"
        title="Live Video Co-Touring"
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Panel title="Live Session" action={<Pill tone="red">● Live · 12:36</Pill>}>
          <div className="relative overflow-hidden rounded-xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt="Live co-touring session with a client" className="h-72 w-full object-cover sm:h-96" src={IMG.interior} />
            <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-md bg-danger px-2 py-0.5 text-[10.5px] font-bold text-white">
              ● LIVE
            </span>
            <span className="absolute right-3 top-3 rounded-md bg-black/60 px-2 py-0.5 text-[10.5px] font-semibold text-white">12:36</span>
            <div className="absolute bottom-3 left-3 flex gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt="Host agent" className="h-8 w-8 rounded-full object-cover ring-2 ring-white/80" src={IMG.avatarOwner} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt="Client" className="h-8 w-8 rounded-full object-cover ring-2 ring-white/80" src={IMG.avatarAgent} />
            </div>
            <div className="absolute bottom-3 right-3 flex gap-1.5">
              {[Phone, Video, MessageSquare].map((Icon, index) => (
                <span className={`grid h-9 w-9 place-items-center rounded-full ${index === 1 ? "bg-danger text-white" : "bg-black/60 text-white"}`} key={index}>
                  <Icon className="h-4 w-4" />
                </span>
              ))}
            </div>
          </div>
          <p className="mt-3 text-[12px] leading-5 text-muted">
            Host: Mekdes T. · Client: Tigist M. · Viewing: 3 Bedroom Apartment, Bole. The client sees the live camera,
            the room labels and the asking price.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button className="inline-flex h-10 items-center rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream" type="button">
              Invite another client
            </button>
            <Link className="inline-flex h-10 items-center rounded-xl border border-line px-4 text-[12.5px] font-semibold" href="/agency/leads">
              Open lead record
            </Link>
            <button className="inline-flex h-10 items-center rounded-xl border border-danger/30 px-4 text-[12.5px] font-semibold text-danger" type="button">
              End tour
            </button>
          </div>
        </Panel>

        <div className="space-y-5">
          <Panel title="Scheduled Co-Tours">
            <ul className="divide-y divide-line text-[12.5px]">
              {upcoming.map((item) => (
                <li className="py-2.5" key={item.time}>
                  <p className="font-bold">{item.property}</p>
                  <p className="text-[11.5px] text-muted">{item.client} · Host {item.agent}</p>
                  <p className="text-[11.5px] font-semibold text-primary">{item.time}</p>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Before the tour">
            <ul className="space-y-2 text-[12.5px] text-foreground/80">
              {[
                "Check mobile signal at the property",
                "Turn on the co-touring fallback recording",
                "Share the room labels and floor plan with the client",
                "Keep the listing price and terms current",
              ].map((tip) => (
                <li className="flex gap-2" key={tip}>
                  <span className="text-ok">✓</span> {tip}
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </PortalShell>
  )
}
