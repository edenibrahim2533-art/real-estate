"use client"

import { useEffect, useMemo, useRef } from "react"
import maplibregl, { type Map as MapLibreMap, type Marker } from "maplibre-gl"
import "maplibre-gl/dist/maplibre-gl.css"
import type { Property } from "@/lib/data-store"

type Coordinates = [longitude: number, latitude: number]

const cityCenters: Record<string, Coordinates> = {
  "addis ababa": [38.7578, 9.0227],
  "bahir dar": [37.3907, 11.5936],
  "hawassa": [38.4772, 7.0621],
  "dire dawa": [41.8605, 9.6009],
  "mekelle": [39.476, 13.4967],
  "adama": [39.2695, 8.54],
}

const neighborhoodCenters: Record<string, Coordinates> = {
  "bole atlas": [38.787, 8.999],
  kazanchis: [38.765, 9.012],
  cmc: [38.82, 9.032],
  "bole medhanealem": [38.788, 8.997],
  sarbet: [38.745, 8.995],
  ayati: [38.85, 9.05],
  gerji: [38.815, 9.017],
  "old airport": [38.75, 8.97],
  summit: [38.83, 9.06],
  "bole rwanda": [38.78, 8.97],
  entoto: [38.78, 9.08],
}

function getAreaKey(property: Property) {
  return `${property.location.city}|${property.location.neighborhood || property.location.subcity}`
}

function getApproximateCenter(property: Property): Coordinates | undefined {
  return neighborhoodCenters[property.location.neighborhood.trim().toLowerCase()]
}

function markerLabel(priceEtb: number, count: number) {
  if (count > 1) return `${count} homes`
  const formatted = new Intl.NumberFormat("en-ET", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(priceEtb)
  return `${formatted} ETB`
}

export function PropertyMap({
  properties,
  selectedId,
  onSelect,
}: {
  properties: Property[]
  selectedId: string | null
  onSelect: (id: string) => void
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<MapLibreMap | null>(null)
  const markersRef = useRef<Marker[]>([])
  const markerElementsRef = useRef<{ element: HTMLButtonElement; propertyIds: string[] }[]>([])
  const onSelectRef = useRef(onSelect)
  const areas = useMemo(() => {
    const groups = new Map<string, Property[]>()
    properties.forEach((property) => {
      if (!getApproximateCenter(property)) return
      const key = getAreaKey(property)
      groups.set(key, [...(groups.get(key) ?? []), property])
    })
    return [...groups.entries()]
  }, [properties])

  useEffect(() => {
    onSelectRef.current = onSelect
  }, [onSelect])

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: "https://tiles.openfreemap.org/styles/liberty",
      center: cityCenters["addis ababa"],
      zoom: 11,
      attributionControl: false,
    })
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right")
    map.addControl(new maplibregl.AttributionControl({ compact: true }), "bottom-right")
    mapRef.current = map

    return () => {
      markersRef.current.forEach((marker) => marker.remove())
      markersRef.current = []
      markerElementsRef.current = []
      map.remove()
      mapRef.current = null
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return

    markersRef.current.forEach((marker) => marker.remove())
    markerElementsRef.current = []
    markersRef.current = areas.map(([key, areaProperties]) => {
      const [city, neighborhood] = key.split("|")
      const center = getApproximateCenter(areaProperties[0])
      if (!center) return null

      const element = document.createElement("button")
      element.type = "button"
      element.className = "property-map-marker"
      element.textContent = markerLabel(areaProperties[0].priceEtb, areaProperties.length)
      element.setAttribute("aria-pressed", String(areaProperties.some((property) => property.id === selectedId)))
      element.setAttribute(
        "aria-label",
        `${areaProperties.length} ${areaProperties.length === 1 ? "listing" : "listings"} near ${neighborhood}, ${city}. Approximate area only.`
      )
      element.addEventListener("click", () => onSelectRef.current(areaProperties[0].id))
      markerElementsRef.current.push({ element, propertyIds: areaProperties.map((property) => property.id) })
      return new maplibregl.Marker({ element, anchor: "bottom" })
        .setLngLat(center)
        .addTo(map)
    }).filter((marker): marker is Marker => marker !== null)

    if (areas.length > 1) {
      const bounds = new maplibregl.LngLatBounds()
      areas.forEach(([, areaProperties]) => {
        const center = getApproximateCenter(areaProperties[0])
        if (center) bounds.extend(center)
      })
      map.fitBounds(bounds, { padding: 72, maxZoom: 12, duration: 500 })
    } else if (areas.length === 1) {
      const center = getApproximateCenter(areas[0][1][0])
      if (center) map.flyTo({ center, zoom: 13, duration: 500 })
    }
  }, [areas])

  useEffect(() => {
    markerElementsRef.current.forEach(({ element, propertyIds }) => {
      element.setAttribute("aria-pressed", String(selectedId !== null && propertyIds.includes(selectedId)))
    })
  }, [selectedId])

  useEffect(() => {
    if (!selectedId) return
    const selected = properties.find((property) => property.id === selectedId)
    const center = selected && getApproximateCenter(selected)
    if (center) mapRef.current?.flyTo({ center, zoom: 13, duration: 450 })
  }, [properties, selectedId])

  if (areas.length === 0) {
    return (
      <div className="grid h-full min-h-[420px] place-items-center bg-surface px-6 text-center">
        <div>
          <p className="font-semibold text-secondary">Map locations are not available yet</p>
          <p className="mt-2 text-sm text-muted">Try another area or browse the full listing results.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative h-full min-h-[420px] w-full">
      <div
        aria-label="Map showing approximate property neighborhoods"
        className="absolute inset-0"
        ref={containerRef}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      />
      <div className="pointer-events-none absolute left-3 top-3 z-10 rounded-xl border border-white/80 bg-card/95 px-3 py-2 shadow-lg backdrop-blur sm:left-4 sm:top-4">
        <p className="text-xs font-semibold text-secondary">Explore by neighborhood</p>
        <p className="mt-0.5 text-[10px] text-muted">Pins show approximate areas, not exact addresses</p>
      </div>
      {properties.some((property) => !getApproximateCenter(property)) && (
        <p className="absolute bottom-3 left-3 z-10 max-w-[220px] rounded-lg bg-card/95 px-3 py-2 text-[10px] text-muted shadow sm:bottom-4 sm:left-4">
          Some listings do not have enough location detail to appear on this map.
        </p>
      )}
      <p className="sr-only" aria-live="polite">
        {areas.length} approximate listing areas on the map.
      </p>
    </div>
  )
}
