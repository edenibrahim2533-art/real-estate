import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  AlertTriangle,
  ArrowUpRight,
  BadgeCheck,
  Bath,
  BedDouble,
  Eye,
  MessageSquare,
  Pencil,
  Ruler,
  ShieldCheck,
} from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Card, Panel, Pill, Progress } from "@/components/ee/ui"
import { findOwnerProperty, ownerProperties } from "@/lib/owner-data"

export const metadata: Metadata = {
  title: "Listing Details | EthioEstate Owner Portal",
  description: "Inspect a listing's performance, verification status and moderation state.",
}

export function generateStaticParams() {
  return ownerProperties.map((property) => ({ id: property.id }))
}

const statusTone = { Published: "green", "Pending Review": "gold", "Action Required": "red", Draft: "grey", Rejected: "red" } as const

export default async function OwnerPropertyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const property = findOwnerProperty(decodeURIComponent(id))
  if (!property) notFound()

  return (
    <PortalShell portal="owner">
      <PageHeader
        actions={
          <>
            <Link
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-card px-4 text-[13px] font-semibold"
              href={`/owner/properties/${property.id}/edit`}
            >
              <Pencil className="h-4 w-4" /> Edit listing
            </Link>
            {property.publicSlug && (
              <Link
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-[13px] font-bold text-cream"
                href={`/properties/${property.publicSlug}`}
              >
                View public page <ArrowUpRight className="h-4 w-4" />
              </Link>
            )}
          </>
        }
        description={`${property.location} · ${property.category} · ${property.listingType}`}
        portal="owner"
        title={property.title}
        trail={[{ label: property.id }]}
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          <Card className="overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt={property.title} className="h-64 w-full object-cover sm:h-80" src={property.image} />
            <div className="flex flex-wrap items-center gap-2 border-b border-line p-4">
              <Pill tone={statusTone[property.status]}>{property.status}</Pill>
              <Pill tone={property.listingType === "Sale" ? "green" : "gold"}>{property.listingType}</Pill>
              <Pill tone="grey">ID {property.id}</Pill>
              <span className="ml-auto font-display text-[22px] font-extrabold text-primary">{property.price}</span>
            </div>
            <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-4">
              {[
                { icon: BedDouble, label: "Bedrooms", value: property.beds || "—" },
                { icon: Bath, label: "Bathrooms", value: property.baths || "—" },
                { icon: Ruler, label: "Area", value: `${property.area} m²` },
                { icon: Eye, label: "Views", value: property.views.toLocaleString("en-US") },
              ].map(({ icon: Icon, label, value }) => (
                <div className="rounded-xl bg-surface/70 px-3 py-2.5" key={label}>
                  <p className="flex items-center gap-1.5 text-[11px] text-muted"><Icon className="h-3.5 w-3.5" /> {label}</p>
                  <p className="mt-0.5 font-display text-[16px] font-extrabold text-foreground">{value}</p>
                </div>
              ))}
            </div>
            <div className="border-t border-line p-4">
              <h2 className="font-display text-[15px] font-bold">Description</h2>
              <p className="mt-2 text-[13px] leading-6 text-foreground/80">{property.description}</p>
            </div>
          </Card>

          {property.reviewerNote && (
            <Card className="border-danger/25 bg-dangersoft p-4">
              <p className="flex items-center gap-2 font-display text-[15px] font-bold text-danger">
                <AlertTriangle className="h-4 w-4" /> Moderator note
              </p>
              <p className="mt-1.5 text-[12.5px] leading-6 text-foreground/80">{property.reviewerNote}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link className="inline-flex h-10 items-center rounded-xl bg-danger px-4 text-[12.5px] font-bold text-white" href={`/owner/properties/${property.id}/edit`}>
                  Resolve listing
                </Link>
                <Link className="inline-flex h-10 items-center rounded-xl border border-danger/30 px-4 text-[12.5px] font-semibold text-danger" href="/owner/approvals">
                  Open approvals
                </Link>
              </div>
            </Card>
          )}
        </div>

        <div className="space-y-5">
          <Panel title="Listing Health & Freshness">
            <p className="text-[12.5px] font-semibold text-foreground/85">{property.freshness}</p>
            <p className="text-[12px] text-muted">{property.next}</p>
            <Progress className="mt-2" tone={property.tone === "red" ? "#c0392b" : property.tone === "gold" ? "#d6a441" : "#1f7a4d"} value={property.progress} />
            <dl className="mt-4 space-y-2 text-[12.5px]">
              <div className="flex justify-between gap-3"><dt className="text-muted">Submitted</dt><dd className="font-semibold">{property.submitted}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted">Last updated</dt><dd className="font-semibold">{property.updated}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted">Assigned agent</dt><dd className="font-semibold">{property.agent}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted">Inquiries</dt><dd className="inline-flex items-center gap-1.5 font-semibold"><MessageSquare className="h-3.5 w-3.5" /> {property.inquiries}</dd></div>
            </dl>
          </Panel>

          <Panel title="Verification">
            <ul className="space-y-2.5 text-[12.5px]">
              <li className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" /> Owner KYC</span>
                <Pill tone="green">Verified</Pill>
              </li>
              <li className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2"><BadgeCheck className="h-4 w-4 text-primary" /> Carta (title deed)</span>
                <Pill tone={property.cartaStatus === "Verified" ? "green" : property.cartaStatus === "In Review" ? "gold" : "red"}>{property.cartaStatus}</Pill>
              </li>
            </ul>
          </Panel>
        </div>
      </div>
    </PortalShell>
  )
}
