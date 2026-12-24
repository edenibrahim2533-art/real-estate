"use client"

import { useEffect, useRef } from "react"
import maplibregl, { type Marker } from "maplibre-gl"
import "maplibre-gl/dist/maplibre-gl.css"
import { usePortalTheme } from "@/components/ee/portal-theme"

const MAP_STYLES = {
  light: "https://tiles.openfreemap.org/styles/liberty",
  dark: "https://tiles.openfreemap.org/styles/dark",
} as const

export interface MapPin {
  slug: string
  label: string
  lat: number
  lng: number
}

export function MarketplaceMap({
  pins,
  selected,
  onSelect,
  center = [38.79, 9.02],
  zoom = 11.4,
  className,
}: {
  pins: MapPin[]
  selected?: string | null
  onSelect?: (slug: string) => void
  center?: [number, number]
  zoom?: number
  className?: string
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const markersRef = useRef<{ marker: Marker; element: HTMLButtonElement; slug: string }[]>([])
  const selectRef = useRef(onSelect)
  selectRef.current = onSelect
  const { theme } = usePortalTheme()
  const themeRef = useRef(theme)
  themeRef.current = theme
  const appliedStyleRef = useRef(theme)

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: MAP_STYLES[themeRef.current],
      center,
      zoom,
      attributionControl: false,
    })
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right")
    map.addControl(new maplibregl.AttributionControl({ compact: true }), "bottom-right")
    mapRef.current = map
    return () => {
      markersRef.current.forEach(({ marker }) => marker.remove())
      markersRef.current = []
      map.remove()
      mapRef.current = null
    }
    // map instance is created once; center/zoom are initial values only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map || appliedStyleRef.current === theme) return
    appliedStyleRef.current = theme
    map.setStyle(MAP_STYLES[theme])
  }, [theme])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    markersRef.current.forEach(({ marker }) => marker.remove())
    markersRef.current = pins.map((pin) => {
      const element = document.createElement("button")
      element.type = "button"
      element.className = "property-map-marker"
      element.textContent = pin.label
      element.setAttribute("aria-label", `${pin.label} — open listing`)
      element.addEventListener("click", () => selectRef.current?.(pin.slug))
      const marker = new maplibregl.Marker({ element, anchor: "bottom" }).setLngLat([pin.lng, pin.lat]).addTo(map)
      return { marker, element, slug: pin.slug }
    })
  }, [pins])

  useEffect(() => {
    markersRef.current.forEach(({ element, slug }) => {
      element.setAttribute("aria-pressed", String(slug === selected))
    })
    const active = pins.find((pin) => pin.slug === selected)
    if (active) mapRef.current?.flyTo({ center: [active.lng, active.lat], zoom: 13, duration: 450 })
  }, [pins, selected])

  return (
    <div className={className}>
      <div
        aria-label="Map of matching properties in Ethiopia"
        className="h-full w-full"
        ref={containerRef}
        role="application"
      />
    </div>
  )
}
