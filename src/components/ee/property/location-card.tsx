"use client"

import { ArrowRight, MapPin } from "lucide-react"
import { Card } from "@/components/ee/ui"
import { formatEthiopianAddress, type EthiopianAddressLocation } from "@/lib/ethiopian-address"
import { PropertyMap } from "./property-map"
import { useTranslation } from "@/i18n-context"

export function PropertyLocationCard({
  lat,
  lng,
  label,
  privacy,
  address,
}: {
  lat: number
  lng: number
  label: string
  privacy: "exact" | "approximate"
  address?: EthiopianAddressLocation
}) {
  const { t } = useTranslation()
  const openMapView = () => {
    window.dispatchEvent(new CustomEvent("ee:view-mode", { detail: "map" }))
  }
  const formattedAddress = address ? formatEthiopianAddress(address) : ""

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-1.5 font-display text-[15px] font-extrabold text-foreground">
          <MapPin aria-hidden="true" className="h-4 w-4 text-primary" /> {t("pdPropertyLocation")}
        </h2>
        <button
          className="inline-flex items-center gap-1 text-[12px] font-bold text-primary transition hover:text-deep"
          onClick={openMapView}
          type="button"
        >
          {t("pdViewLargerMap")} <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="mt-3">
        <PropertyMap
          className="h-[192px]"
          key={`${lat}-${lng}`}
          label={label}
          lat={lat}
          lng={lng}
          privacy={privacy}
          variant="card"
        />
      </div>
      {formattedAddress && (
        <p className="mt-3 flex items-start gap-1.5 text-[12px] leading-5 text-muted">
          <MapPin aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
          <span>{formattedAddress}</span>
        </p>
      )}
    </Card>
  )
}
