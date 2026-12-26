"use client"

import { useState } from "react"
import { useTranslation } from "@/i18n-context"
import { useMarketplace } from "@/context/marketplace-context"
import { apiSend } from "@/lib/api"
import {
  ADDIS_ABABA_SUBCITIES,
  ETHIOPIAN_REGIONS,
  isCharteredCity,
  normalizeRegion,
  parseEthiopianAddress,
  regionDisplayName,
} from "@/lib/ethiopian-address"
import { formatPrice } from "@/lib/format"
import type { Property } from "@/lib/data-store"
import type { PanoramaScene, PropertyVideo } from "@/lib/property-details"
import { MediaManager } from "@/components/dashboard/media-manager"

const PURPOSES = [
  { value: "sale" as const, labelKey: "forSale" },
  { value: "rent" as const, labelKey: "forRent" },
] as const

const TYPES = [
  { value: "house" as const, labelKey: "house" },
  { value: "apartment" as const, labelKey: "apartment" },
  { value: "condo" as const, labelKey: "condo" },
  { value: "land" as const, labelKey: "land" },
  { value: "commercial" as const, labelKey: "commercial" },
  { value: "villa" as const, labelKey: "villa" },
] as const

interface ListingFormProps {
  initial?: Property | null
  onSaved: () => void
  onCancel: () => void
}

export function ListingForm({ initial, onSaved, onCancel }: ListingFormProps) {
  const { t, language } = useTranslation()
  const { user, token } = useMarketplace()
  const isAdmin = user?.role === "admin"
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  const [title, setTitle] = useState(initial?.title ?? "")
  const [description, setDescription] = useState(initial?.description ?? "")
  const [purpose, setPurpose] = useState(initial?.purpose ?? "sale")
  const [propertyType, setPropertyType] = useState(initial?.propertyType ?? "house")
  const [priceEtb, setPriceEtb] = useState(initial?.priceEtb ?? 0)
  const [priceUsd, setPriceUsd] = useState(initial?.priceUsd ?? "")
  const [region, setRegion] = useState(initial?.location.region ?? normalizeRegion(initial?.location.city) ?? "")
  const [zone, setZone] = useState(initial?.location.zone ?? "")
  const [city, setCity] = useState(initial?.location.city ?? "")
  const [subcity, setSubcity] = useState(initial?.location.subcity ?? "")
  const [neighborhood, setNeighborhood] = useState(initial?.location.neighborhood ?? "")
  const [woreda, setWoreda] = useState(initial?.location.woreda ?? "")
  const [kebele, setKebele] = useState(initial?.location.kebele ?? "")
  const [houseNumber, setHouseNumber] = useState(initial?.location.houseNumber ?? "")
  const [address, setAddress] = useState(initial?.location.address ?? "")
  const chartered = isCharteredCity(region)
  const addisAbaba = region === "Addis Ababa"

  const selectRegion = (value: string) => {
    setRegion(value)
    if (isCharteredCity(value)) {
      setZone("")
      if (!city.trim() || isCharteredCity(city)) setCity(value)
    }
  }
  const [bedrooms, setBedrooms] = useState(initial?.bedrooms ?? 0)
  const [bathrooms, setBathrooms] = useState(initial?.bathrooms ?? 0)
  const [areaSqm, setAreaSqm] = useState(initial?.areaSqm ?? 0)
  const [yearBuilt, setYearBuilt] = useState(initial?.yearBuilt ?? "")
  const [images, setImages] = useState<string[]>(initial?.images ?? [])
  const [panoramas, setPanoramas] = useState<PanoramaScene[]>(initial?.media?.panoramas ?? [])
  const [video, setVideo] = useState<PropertyVideo | null>(initial?.media?.video ?? null)
  const [amenities, setAmenities] = useState(initial?.amenities.join(",") ?? "")
  const [featured, setFeatured] = useState(initial?.featured ?? false)
  const [cartaVerified, setCartaVerified] = useState(initial?.cartaVerified ?? false)
  const [cartaId, setCartaId] = useState(initial?.cartaId ?? "")

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError("")

    if (!title.trim() || !description.trim() || !city.trim() || !subcity.trim() || !neighborhood.trim()) {
      setError(t("requiredFields"))
      return
    }
    const parsedAddress = parseEthiopianAddress({ region, zone, woreda, kebele, houseNumber })
    if (!parsedAddress.ok) {
      const messageKey =
        parsedAddress.code === "zone_required"
          ? "zoneRequired"
          : parsedAddress.code === "house_number_invalid"
            ? "houseNumberInvalid"
            : parsedAddress.code === "field_too_long"
              ? "addressTooLong"
              : "ethiopianAddressRequired"
      setError(t(messageKey))
      return
    }
    if (!priceEtb || priceEtb <= 0) {
      setError(t("priceRequired"))
      return
    }
    if (images.length === 0) {
      setError(t("imagesRequired"))
      return
    }

    const previousMedia = initial?.media ?? null
    const hasMedia =
      panoramas.length > 0 || video !== null || Boolean(previousMedia?.model) || Boolean(previousMedia?.floorPlans)

    setBusy(true)
    try {
      const body = {
        title: title.trim(),
        description: description.trim(),
        purpose,
        propertyType,
        priceEtb: Number(priceEtb),
        priceUsd: priceUsd ? Number(priceUsd) : undefined,
        location: {
          city: city.trim(),
          subcity: subcity.trim(),
          neighborhood: neighborhood.trim(),
          address: address.trim() || undefined,
          ...parsedAddress.address,
        },
        bedrooms: Number(bedrooms),
        bathrooms: Number(bathrooms),
        areaSqm: Number(areaSqm),
        yearBuilt: yearBuilt ? Number(yearBuilt) : undefined,
        images,
        media: hasMedia ? { ...(previousMedia ?? {}), panoramas, video } : null,
        amenities: amenities.split(",").map((s) => s.trim()).filter(Boolean),
        featured,
        cartaVerified,
        cartaId: cartaId.trim() || undefined,
      }

      if (initial) {
        await apiSend(`/api/properties/${initial.id}`, "PATCH", body, token ?? undefined)
        toastSuccess(t("listingUpdated"))
      } else {
        await apiSend("/api/properties", "POST", body, token ?? undefined)
        toastSuccess(t("listingCreated"))
      }
      onSaved()
    } catch (err) {
      setError(err instanceof Error ? err.message : t("saveFailed"))
    } finally {
      setBusy(false)
    }
  }

  const toastSuccess = (message: string) => {
    // Minimal toast without importing sonner to keep bundle small
    // (sonner is available globally via provider)
    const event = new CustomEvent("toast-success", { detail: { message } })
    window.dispatchEvent(event)
  }

  return (
    <div className="rounded-3xl border border-border bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between gap-3 mb-5">
        <h2 className="text-lg font-bold text-secondary">
          {initial ? t("editListing") : t("newListing")}
        </h2>
        <button type="button" onClick={onCancel} className="text-xs font-bold text-muted hover:underline">
          {t("cancel")}
        </button>
      </div>

      {error && (
        <p className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          {error}
        </p>
      )}

      <form onSubmit={submit} className="grid gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              {t("titleLabel")}
            </span>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-secondary outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              {t("propertyTypeLabel")}
            </span>
            <select value={propertyType} onChange={(e) => {
              const selected = TYPES.find((item) => item.value === e.target.value)
              if (selected) setPropertyType(selected.value)
            }} className="w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-secondary outline-none focus:border-primary focus:ring-2 focus:ring-primary/20">
              {TYPES.map((item) => (
                <option key={item.value} value={item.value}>
                  {t(item.labelKey)}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
            {t("descriptionLabel")}
          </span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            className="w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-secondary outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              {t("purposeLabel")}
            </span>
            <select value={purpose} onChange={(e) => {
              const selected = PURPOSES.find((item) => item.value === e.target.value)
              if (selected) setPurpose(selected.value)
            }} className="w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-secondary outline-none focus:border-primary focus:ring-2 focus:ring-primary/20">
              {PURPOSES.map((item) => (
                <option key={item.value} value={item.value}>
                  {t(item.labelKey)}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              {t("priceEtbLabel")}
            </span>
            <input
              type="number"
              value={priceEtb}
              onChange={(e) => setPriceEtb(Number(e.target.value))}
              className="w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-secondary outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              {t("priceUsdLabel")}
            </span>
            <input
              type="number"
              value={priceUsd}
              onChange={(e) => setPriceUsd(e.target.value)}
              placeholder="Optional"
              className="w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-secondary outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              {t("regionLabel")}
            </span>
            <select
              required
              value={region}
              onChange={(e) => selectRegion(e.target.value)}
              className="w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-secondary outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            >
              <option value="">{t("regionLabel")}</option>
              {ETHIOPIAN_REGIONS.map((item) => (
                <option key={item} value={item}>
                  {regionDisplayName(item, language)}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              {t("zoneLabel")}
            </span>
            <input
              value={zone}
              onChange={(e) => setZone(e.target.value)}
              disabled={chartered}
              required={!chartered}
              placeholder={chartered ? "—" : "e.g. East Shewa"}
              className="w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-secondary outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:bg-slate-50 disabled:text-slate-400"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              {t("woredaLabel")}
            </span>
            <input
              value={woreda}
              onChange={(e) => setWoreda(e.target.value)}
              required
              placeholder="e.g. 03"
              className="w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-secondary outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              {t("cityLabel")}
            </span>
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              required
              className="w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-secondary outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              {t("subcityLabel")}
            </span>
            <input
              value={subcity}
              onChange={(e) => setSubcity(e.target.value)}
              list={addisAbaba ? "addis-subcities" : undefined}
              required
              className="w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-secondary outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>
        </div>
        {addisAbaba && (
          <datalist id="addis-subcities">
            {ADDIS_ABABA_SUBCITIES.map((item) => (
              <option key={item.en} value={item.en}>
                {item[language]}
              </option>
            ))}
          </datalist>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              {t("neighborhoodLabel")}
            </span>
            <input
              value={neighborhood}
              onChange={(e) => setNeighborhood(e.target.value)}
              required
              className="w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-secondary outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              {t("kebeleLabel")}
            </span>
            <input
              value={kebele}
              onChange={(e) => setKebele(e.target.value)}
              required
              placeholder="e.g. 05"
              className="w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-secondary outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              {t("houseNumberLabel")}
            </span>
            <input
              value={houseNumber}
              onChange={(e) => setHouseNumber(e.target.value)}
              placeholder="e.g. New or 3/12"
              className="w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-secondary outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              {t("addressLabel")}
            </span>
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Optional"
              className="w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-secondary outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>
        </div>
        <p className="text-[11px] leading-5 text-muted">{t("addressHint")}</p>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              {t("bedroomsLabel")}
            </span>
            <input
              type="number"
              value={bedrooms}
              onChange={(e) => setBedrooms(Number(e.target.value))}
              className="w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-secondary outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              {t("bathroomsLabel")}
            </span>
            <input
              type="number"
              value={bathrooms}
              onChange={(e) => setBathrooms(Number(e.target.value))}
              className="w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-secondary outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              {t("areaLabel")}
            </span>
            <input
              type="number"
              value={areaSqm}
              onChange={(e) => setAreaSqm(Number(e.target.value))}
              className="w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-secondary outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              {t("yearBuiltLabel")}
            </span>
            <input
              type="number"
              value={yearBuilt}
              onChange={(e) => setYearBuilt(e.target.value)}
              placeholder="Optional"
              className="w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-secondary outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>
        </div>

        <MediaManager
          images={images}
          onImagesChange={setImages}
          panoramas={panoramas}
          onPanoramasChange={setPanoramas}
          video={video}
          onVideoChange={setVideo}
          token={token ?? undefined}
        />

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
            {t("amenitiesLabel")}
          </span>
          <input
            value={amenities}
            onChange={(e) => setAmenities(e.target.value)}
            placeholder="WiFi, Parking, Garden, Gym"
            className="w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-secondary outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
          <span className="mt-1 block text-[11px] text-muted">{t("amenitiesHint")}</span>
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className={`flex items-center gap-2 ${isAdmin ? "cursor-pointer" : "cursor-not-allowed opacity-60"}`}>
            <input
              type="checkbox"
              checked={featured}
              disabled={!isAdmin}
              onChange={(e) => setFeatured(e.target.checked)}
              className="rounded border-border text-primary focus:ring-primary"
            />
            <span className="text-sm text-secondary">{t("featuredLabel")}</span>
          </label>
          <label className={`flex items-center gap-2 ${isAdmin ? "cursor-pointer" : "cursor-not-allowed opacity-60"}`}>
            <input
              type="checkbox"
              checked={cartaVerified}
              disabled={!isAdmin}
              onChange={(e) => setCartaVerified(e.target.checked)}
              className="rounded border-border text-primary focus:ring-primary"
            />
            <span className="text-sm text-secondary">{t("cartaVerifiedLabel")}</span>
          </label>
        </div>
        {!isAdmin && (
          <p className="text-[11px] leading-5 text-muted">
            Featured placement and Carta verification are applied by EthioEstate moderators after review.
          </p>
        )}

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
            {t("cartaIdLabel")}
          </span>
          <input
            value={cartaId}
            onChange={(e) => setCartaId(e.target.value)}
            placeholder="Optional"
            className="w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-secondary outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </label>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={busy}
            className="rounded-full bg-primary px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-primary-dark disabled:opacity-60"
          >
            {busy ? t("saving") : t("save")}
          </button>
          <button type="button" onClick={onCancel} className="rounded-full border border-border px-6 py-3 text-sm font-bold text-secondary transition-colors hover:border-primary hover:text-primary">
            {t("cancel")}
          </button>
        </div>
      </form>
    </div>
  )
}
