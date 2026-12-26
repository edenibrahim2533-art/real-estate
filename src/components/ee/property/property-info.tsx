import Link from "next/link"
import type { ReactNode } from "react"
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpDown,
  BadgeCheck,
  Bath,
  BedDouble,
  Car,
  Cctv,
  Check,
  Clock,
  DoorOpen,
  Droplets,
  Dumbbell,
  FileText,
  House,
  MapPin,
  ShieldCheck,
  Smile,
  Sofa,
  Star,
  Trees,
  UtensilsCrossed,
  Wifi,
  Zap,
  type LucideIcon,
} from "lucide-react"
import { ListingCard } from "@/components/ee/listing-card"
import { Card, Pill } from "@/components/ee/ui"
import { etb, type Listing } from "@/lib/ee-data"
import type { EthiopianAddressLocation } from "@/lib/ethiopian-address"
import type { AmenityKey, PropertyDetail } from "@/lib/property-details"
import { cn } from "@/lib/utils"

function featureIcon(key: AmenityKey): LucideIcon {
  switch (key) {
    case "bed":
      return BedDouble
    case "bath":
      return Bath
    case "living":
      return Sofa
    case "kitchen":
      return UtensilsCrossed
    case "balcony":
      return DoorOpen
    case "parking":
      return Car
    case "elevator":
      return ArrowUpDown
    case "gym":
      return Dumbbell
    case "security":
      return ShieldCheck
    case "generator":
      return Zap
    case "water":
      return Droplets
    case "internet":
      return Wifi
    case "cctv":
      return Cctv
    case "playground":
      return Smile
    case "garden":
      return Trees
    case "furnished":
      return Sofa
    default:
      return Check
  }
}

export function PropertyHeading({ listing, detail }: { listing: Listing; detail: PropertyDetail }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <Link
          className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-muted transition hover:text-primary"
          href="/search"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" /> Back to Results
        </Link>
        <h1 className="mt-2 max-w-3xl text-balance font-display text-[26px] font-extrabold leading-tight text-foreground sm:text-[30px]">
          {listing.title}
        </h1>
        <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[13px] text-muted">
          <MapPin aria-hidden="true" className="h-4 w-4 text-primary" /> {listing.location}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
        <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-foreground">
          <Star aria-hidden="true" className="h-4 w-4 fill-gold text-gold" /> {detail.rating.toFixed(1)}
          <span className="font-normal text-muted">({detail.reviewCount} reviews)</span>
        </span>
        {listing.verified && (
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-brandsoft px-3 py-2 text-[12.5px] font-bold text-primary">
            <BadgeCheck aria-hidden="true" className="h-[18px] w-[18px] text-ok" /> Verified Property
          </span>
        )}
        <div className="rounded-xl bg-brandsoft px-4 py-2 text-right">
          <p className="font-display text-[21px] font-extrabold leading-none tracking-tight text-deep sm:text-[23px]">
            {etb(listing.price)}
            {listing.purpose === "rent" && <span className="ml-1 text-[12px] font-bold text-deep/70">/mo</span>}
          </p>
          <p className="mt-1 text-[11.5px] font-semibold text-ok">{listing.purpose === "rent" ? "For Rent" : "For Sale"}</p>
        </div>
      </div>
    </div>
  )
}

function DetailRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-line/60 pb-2 last:border-b-0 last:pb-0">
      <dt className="text-muted">{label}</dt>
      <dd className="flex items-center gap-1 text-right font-semibold text-foreground">{value}</dd>
    </div>
  )
}

export function PropertyFacts({
  listing,
  detail,
  address,
}: {
  listing: Listing
  detail: PropertyDetail
  address?: EthiopianAddressLocation
}) {
  const rows: Array<{ label: string; value: ReactNode }> = [
    { label: "Property Type", value: listing.type },
    ...(address?.region ? [{ label: "Region", value: address.region }] : []),
    ...(address?.zone ? [{ label: "Zone", value: address.zone }] : []),
    ...(address?.woreda ? [{ label: "Woreda", value: address.woreda }] : []),
    ...(address?.kebele ? [{ label: "Kebele", value: address.kebele }] : []),
    ...(address?.houseNumber ? [{ label: "House No.", value: address.houseNumber }] : []),
    ...(address?.address ? [{ label: "Street / landmark", value: address.address }] : []),
    { label: "Size", value: `${listing.area} m²` },
    ...(detail.floor && detail.floor !== "—" ? [{ label: "Floor", value: detail.floor }] : []),
    { label: "Condition", value: detail.condition },
    ...(detail.yearBuilt ? [{ label: "Year Built", value: String(detail.yearBuilt) }] : []),
    ...(detail.livingRooms > 0 ? [{ label: "Living Rooms", value: String(detail.livingRooms) }] : []),
    {
      label: "Carta Status",
      value: detail.cartaVerified ? (
        <span className="inline-flex items-center gap-1 text-ok">
          Verified <BadgeCheck aria-hidden="true" className="h-4 w-4" />
        </span>
      ) : (
        <span className="text-golddeep">Pending</span>
      ),
    },
    { label: "Availability", value: detail.availability },
  ]

  return (
    <div className="grid gap-4 lg:grid-cols-[1.45fr_1fr]">
      <Card className="p-4 sm:p-5">
        <h2 className="flex items-center gap-2 font-display text-[16px] font-extrabold text-foreground">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brandsoft text-primary">
            <House aria-hidden="true" className="h-4 w-4" />
          </span>
          Property Features
        </h2>
        {detail.features.length > 0 ? (
          <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3.5 sm:grid-cols-3 2xl:grid-cols-4">
            {detail.features.map((feature) => {
              const Icon = featureIcon(feature.key)
              return (
                <li className="flex items-center gap-2" key={`${feature.key}-${feature.label}`}>
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-brandsoft text-primary">
                    <Icon aria-hidden="true" className="h-4 w-4" />
                  </span>
                  <span className="text-[12px] font-semibold leading-tight text-foreground/90">{feature.label}</span>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="mt-3 text-[12.5px] text-muted">Feature details are being confirmed with the lister.</p>
        )}
      </Card>

      <Card className="p-4 sm:p-5">
        <h2 className="flex items-center gap-2 font-display text-[16px] font-extrabold text-foreground">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brandsoft text-primary">
            <FileText aria-hidden="true" className="h-4 w-4" />
          </span>
          Property Details
        </h2>
        <dl className="mt-4 space-y-2.5 text-[12.5px]">
          {rows.map((row) => (
            <DetailRow key={row.label} label={row.label} value={row.value} />
          ))}
        </dl>
      </Card>
    </div>
  )
}

export function PropertyAbout({ detail }: { detail: PropertyDetail }) {
  return (
    <section aria-labelledby="about-title" className="scroll-mt-24" id="overview">
      <Card className="p-4 sm:p-5">
        <h2 className="font-display text-[16px] font-extrabold text-foreground" id="about-title">
          About this property
        </h2>
        <p className="mt-2.5 max-w-4xl text-[13.5px] leading-7 text-foreground/80">{detail.description}</p>

        {detail.amenities.length > 0 && (
          <>
            <h3 className="mt-5 font-display text-[14.5px] font-extrabold text-foreground">Amenities &amp; services</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {detail.amenities.map((amenity) => {
                const Icon = featureIcon(amenity.key)
                return (
                  <li
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface/60 px-2.5 py-1.5 text-[12px] font-medium text-foreground/85"
                    key={amenity.label}
                  >
                    <Icon aria-hidden="true" className="h-4 w-4 text-golddeep" /> {amenity.label}
                  </li>
                )
              })}
            </ul>
          </>
        )}
      </Card>
    </section>
  )
}

export function PropertyVerification({ listing, detail }: { listing: Listing; detail: PropertyDetail }) {
  const verified = detail.cartaVerified && listing.verified
  const checks = [
    {
      title: "Title deed (Carta)",
      body: detail.cartaVerified ? `Verified on record${detail.cartaId ? ` · ${detail.cartaId}` : ""}` : "Carta verification pending",
      ok: detail.cartaVerified,
    },
    {
      title: "Owner identity (KYC)",
      body: listing.verified ? "National ID matched to the owner record" : "Identity verification pending",
      ok: listing.verified,
    },
    {
      title: "Ownership check",
      body: listing.verified ? "No disputes or duplicate listings found" : "Ownership check in progress",
      ok: listing.verified,
    },
    {
      title: "Listing freshness",
      body: `Last verified ${detail.lastVerifiedAt}`,
      ok: true,
    },
  ]

  return (
    <section aria-labelledby="verification-title" className="scroll-mt-24" id="documents">
      <Card className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-display text-[16px] font-extrabold text-foreground" id="verification-title">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-brandsoft text-primary">
              <ShieldCheck aria-hidden="true" className="h-4 w-4" />
            </span>
            Verification &amp; Compliance
          </h2>
          <Pill tone={verified ? "green" : "gold"}>{verified ? "Fully verified" : "Verification in progress"}</Pill>
        </div>

        <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {checks.map((item) => (
            <li className="flex items-start gap-2.5 rounded-xl border border-line bg-surface/40 p-3" key={item.title}>
              <span
                className={cn(
                  "mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full",
                  item.ok ? "bg-oksoft text-ok" : "bg-goldsoft text-golddeep"
                )}
              >
                {item.ok ? <Check aria-hidden="true" className="h-3.5 w-3.5" /> : <Clock aria-hidden="true" className="h-3.5 w-3.5" />}
              </span>
              <span>
                <span className="block text-[12.5px] font-bold text-foreground">{item.title}</span>
                <span className="block text-[11.5px] leading-5 text-muted">{item.body}</span>
              </span>
            </li>
          ))}
        </ul>

        <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[12px] text-muted">
          <div className="flex items-center gap-1.5">
            <dt>Availability:</dt>
            <dd className="font-semibold text-foreground">{detail.availability}</dd>
          </div>
          <div className="flex items-center gap-1.5">
            <dt>Last verified:</dt>
            <dd className="font-semibold text-foreground">{detail.lastVerifiedAt}</dd>
          </div>
          {detail.cartaId && (
            <div className="flex items-center gap-1.5">
              <dt>Carta ID:</dt>
              <dd className="font-semibold text-foreground">{detail.cartaId}</dd>
            </div>
          )}
        </dl>
      </Card>
    </section>
  )
}

export function SimilarProperties({ listings: items }: { listings: Listing[] }) {
  if (items.length === 0) return null
  return (
    <section aria-labelledby="similar-title" className="mt-8">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-golddeep">Keep exploring</p>
          <h2 className="mt-1 font-display text-[22px] font-extrabold text-foreground" id="similar-title">
            Similar properties
          </h2>
        </div>
        <Link
          className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-line bg-card px-3.5 text-[12.5px] font-bold text-primary transition hover:border-primary/50"
          href="/search"
        >
          View all properties <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
        </Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => (
          <ListingCard key={item.slug} listing={item} />
        ))}
      </div>
    </section>
  )
}
