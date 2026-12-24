"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import maplibregl, { type Marker, type StyleSpecification } from "maplibre-gl"
import "maplibre-gl/dist/maplibre-gl.css"
import {
  Bus,
  Crosshair,
  ExternalLink,
  GraduationCap,
  Hospital,
  LocateFixed,
  Loader2,
  Maximize,
  Minimize,
  Minus,
  Plus,
  RotateCcw,
  ShoppingBag,
} from "lucide-react"
import { usePortalTheme } from "@/components/ee/portal-theme"
import type { NearbyKind, NearbyPlace } from "@/lib/property-details"
import { cn } from "@/lib/utils"
import { useFullscreen } from "./media-utils"

const STREETS_LIGHT = "https://tiles.openfreemap.org/styles/liberty"
const STREETS_DARK = "https://tiles.openfreemap.org/styles/dark"

const POI_META: Record<NearbyKind, { letter: string; label: string }> = {
  school: { letter: "S", label: "School" },
  hospital: { letter: "H", label: "Hospital" },
  shopping: { letter: "M", label: "Shopping" },
  transport: { letter: "T", label: "Transport" },
}

const POI_ICONS: Record<NearbyKind, typeof GraduationCap> = {
  school: GraduationCap,
  hospital: Hospital,
  shopping: ShoppingBag,
  transport: Bus,
}

function satelliteStyle(): StyleSpecification {
  return {
    version: 8,
    sources: {
      esriImagery: {
        type: "raster",
        tiles: [
          "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        ],
        tileSize: 256,
        maxzoom: 19,
        attribution: "Imagery © Esri, Maxar, Earthstar Geographics",
      },
      esriLabels: {
        type: "raster",
        tiles: [
          "https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
        ],
        tileSize: 256,
        maxzoom: 19,
      },
    },
    layers: [
      { id: "esri-imagery", type: "raster", source: "esriImagery" },
      { id: "esri-labels", type: "raster", source: "esriLabels" },
    ],
  }
}

function buildStyle(layer: "map" | "satellite", theme: "light" | "dark") {
  if (layer === "satellite") return satelliteStyle()
  return theme === "dark" ? STREETS_DARK : STREETS_LIGHT
}

function haversineMeters(lat1: number, lng1: number, lat2: number, lng2: number) {
  const toRad = (value: number) => (value * Math.PI) / 180
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
  return 2 * 6_371_000 * Math.asin(Math.sqrt(a))
}

function formatDistance(meters: number) {
  if (meters < 1000) return `${Math.round(meters / 10) * 10} m`
  return `${(meters / 1000).toFixed(1)} km`
}

function createPropertyPin(label: string) {
  const wrapper = document.createElement("div")
  wrapper.className = "ee-map-pin"
  const dot = document.createElement("span")
  dot.className = "ee-map-pin__dot"
  dot.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.8 12 3.4l9 7.4V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1v-9.2Z" fill="currentColor"/></svg>'
  const tag = document.createElement("span")
  tag.className = "ee-map-pin__label"
  tag.textContent = label
  wrapper.append(dot, tag)
  return wrapper
}

function createApproximateArea(label: string) {
  const wrapper = document.createElement("div")
  wrapper.className = "ee-map-approx"
  const area = document.createElement("span")
  area.className = "ee-map-approx__area"
  const badge = document.createElement("span")
  badge.className = "ee-map-approx__label"
  badge.textContent = label
  wrapper.append(area, badge)
  wrapper.setAttribute("role", "img")
  wrapper.setAttribute("aria-label", `Approximate location area in ${label}`)
  return wrapper
}

function MapAttribution({ layer }: { layer: "map" | "satellite" }) {
  return (
    <span className="pointer-events-auto inline-flex items-center gap-1 rounded-md bg-card/85 px-1.5 py-0.5 text-[9.5px] font-medium text-muted backdrop-blur">
      {layer === "satellite" ? (
        <span>Imagery © Esri, Maxar, Earthstar Geographics</span>
      ) : (
        <>
          <a
            className="hover:text-primary hover:underline"
            href="https://www.openstreetmap.org/copyright"
            rel="noopener noreferrer"
            target="_blank"
          >
            © OpenStreetMap
          </a>
          <span aria-hidden="true">·</span>
          <a
            className="hover:text-primary hover:underline"
            href="https://openfreemap.org"
            rel="noopener noreferrer"
            target="_blank"
          >
            OpenFreeMap
          </a>
        </>
      )}
    </span>
  )
}

interface PropertyMapProps {
  lat: number
  lng: number
  label: string
  privacy: "exact" | "approximate"
  nearby?: NearbyPlace[]
  variant?: "view" | "card"
  className?: string
}

export function PropertyMap({
  lat,
  lng,
  label,
  privacy,
  nearby = [],
  variant = "view",
  className,
}: PropertyMapProps) {
  const { theme } = usePortalTheme()
  const [layer, setLayer] = useState<"map" | "satellite">("map")
  const [focusedPlace, setFocusedPlace] = useState<string | null>(null)
  const [locating, setLocating] = useState(false)
  const [locationMessage, setLocationMessage] = useState<string | null>(null)
  const [mapError, setMapError] = useState(false)
  const [mapReady, setMapReady] = useState(false)
  const stageRef = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const propertyMarkerRef = useRef<Marker | null>(null)
  const nearbyMarkersRef = useRef<Array<{ name: string; element: HTMLButtonElement; marker: Marker }>>([])
  const userMarkerRef = useRef<Marker | null>(null)
  const layerRef = useRef(layer)
  layerRef.current = layer
  const themeRef = useRef(theme)
  themeRef.current = theme
  const appliedStyleRef = useRef({ layer, theme })
  const { isFullscreen, toggleFullscreen } = useFullscreen(stageRef)

  const places = useMemo(
    () =>
      nearby
        .map((place) => ({ ...place, meters: haversineMeters(lat, lng, place.lat, place.lng) }))
        .sort((a, b) => a.meters - b.meters),
    [nearby, lat, lng]
  )

  useEffect(() => {
    const container = containerRef.current
    if (!container || mapRef.current) return

    let map: maplibregl.Map
    try {
      map = new maplibregl.Map({
        container,
        style: buildStyle(layerRef.current, themeRef.current),
        center: [lng, lat],
        zoom: variant === "card" ? 13.2 : 13.5,
        attributionControl: false,
        scrollZoom: variant === "view",
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
      })
    } catch {
      setMapError(true)
      return
    }
    map.touchZoomRotate.disableRotation()
    map.on("load", () => setMapReady(true))
    mapRef.current = map
    appliedStyleRef.current = { layer: layerRef.current, theme: themeRef.current }

    const propertyMarker = new maplibregl.Marker({
      element: privacy === "approximate" ? createApproximateArea(label) : createPropertyPin(label),
      anchor: privacy === "approximate" ? "center" : "bottom",
    })
      .setLngLat([lng, lat])
      .addTo(map)
    propertyMarkerRef.current = propertyMarker

    if (variant === "view") {
      nearbyMarkersRef.current = nearby.map((place) => {
        const element = document.createElement("button")
        element.type = "button"
        element.className = `ee-poi ee-poi--${place.kind}`
        element.textContent = POI_META[place.kind].letter
        const distance = formatDistance(haversineMeters(lat, lng, place.lat, place.lng))
        element.title = `${place.name} · ${distance}`
        element.setAttribute("aria-label", `${place.name}, ${distance} away. Focus on map.`)
        element.addEventListener("click", () => setFocusedPlace(place.name))
        const marker = new maplibregl.Marker({ element, anchor: "center" }).setLngLat([place.lng, place.lat]).addTo(map)
        return { name: place.name, element, marker }
      })
    }

    return () => {
      nearbyMarkersRef.current.forEach(({ marker }) => marker.remove())
      nearbyMarkersRef.current = []
      propertyMarker.remove()
      propertyMarkerRef.current = null
      userMarkerRef.current?.remove()
      userMarkerRef.current = null
      map.remove()
      mapRef.current = null
    }
    // The component is re-mounted (keyed) when the property changes, so the map is created once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    const applied = appliedStyleRef.current
    if (applied.layer === layer && applied.theme === theme) return
    appliedStyleRef.current = { layer, theme }
    map.setStyle(buildStyle(layer, theme))
  }, [layer, theme])

  useEffect(() => {
    nearbyMarkersRef.current.forEach(({ name, element }) => element.classList.toggle("is-active", name === focusedPlace))
  }, [focusedPlace])

  useEffect(() => {
    if (!isFullscreen) return
    const map = mapRef.current
    if (!map) return
    const timer = window.setTimeout(() => map.resize(), 80)
    return () => window.clearTimeout(timer)
  }, [isFullscreen])

  const focusPlace = useCallback(
    (name: string | null) => {
      setFocusedPlace(name)
      const map = mapRef.current
      if (!map) return
      if (!name) {
        map.flyTo({ center: [lng, lat], zoom: variant === "card" ? 13.2 : 13.5, duration: 650 })
        return
      }
      const place = nearby.find((item) => item.name === name)
      if (place) map.flyTo({ center: [place.lng, place.lat], zoom: 15.2, duration: 700 })
    },
    [lat, lng, nearby, variant]
  )

  const zoomBy = (delta: 1 | -1) => {
    const map = mapRef.current
    if (!map) return
    map.easeTo({ zoom: map.getZoom() + delta, duration: 220 })
  }

  const locateUser = () => {
    if (!navigator.geolocation) {
      setLocationMessage("Location is not available in this browser.")
      return
    }
    setLocating(true)
    setLocationMessage("Finding your current location…")
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const map = mapRef.current
        setLocating(false)
        if (!map) return
        const { latitude, longitude } = position.coords
        if (!userMarkerRef.current) {
          const element = document.createElement("div")
          element.className = "ee-map-user"
          element.setAttribute("aria-label", "Your current location")
          userMarkerRef.current = new maplibregl.Marker({ element, anchor: "center" })
            .setLngLat([longitude, latitude])
            .addTo(map)
        } else {
          userMarkerRef.current.setLngLat([longitude, latitude])
        }
        map.flyTo({ center: [longitude, latitude], zoom: 14.2, duration: 700 })
        setLocationMessage("Showing your current location.")
      },
      () => {
        setLocating(false)
        setLocationMessage("We could not access your location. Check your browser permissions.")
      },
      { enableHighAccuracy: false, timeout: 8000 }
    )
  }

  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`

  const controlButtonClass =
    "grid h-9 w-9 place-items-center rounded-xl border border-line bg-card/95 text-foreground shadow-card backdrop-blur transition hover:border-primary/50 hover:text-primary disabled:opacity-50"

  return (
    <div>
      <div
        className={cn(
          "ee-map-shell relative overflow-hidden rounded-2xl border border-line bg-surface",
          variant === "view" && "h-[280px] sm:h-[380px] lg:h-[420px] xl:h-[460px]",
          className
        )}
        data-fullscreen={isFullscreen ? "true" : undefined}
        ref={stageRef}
      >
        <div className="absolute inset-0">
          <div
            aria-label={`Map showing ${privacy === "approximate" ? "the approximate area of" : "the location of"} ${label}`}
            className="h-full w-full"
            ref={containerRef}
            role="application"
          />
        </div>

        {!mapReady && !mapError && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center bg-surface">
            <span className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-muted">
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" /> Loading map…
            </span>
          </div>
        )}

        {mapError && (
          <div className="absolute inset-0 grid place-items-center bg-surface p-6 text-center">
            <div>
              <p className="text-[13.5px] font-bold text-foreground">The map could not be loaded</p>
              <p className="mt-1 text-[12.5px] leading-5 text-muted">
                The location is at approximately {lat.toFixed(3)}, {lng.toFixed(3)}.
              </p>
              <a
                className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-3.5 text-[12.5px] font-bold text-cream"
                href={directionsUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                Open directions <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        )}

        {variant === "view" && (
          <>
            <div className="absolute left-3 top-3 z-20 flex rounded-xl border border-line bg-card/95 p-1 shadow-card backdrop-blur">
              {(["map", "satellite"] as const).map((option) => {
                const active = layer === option
                return (
                  <button
                    aria-pressed={active}
                    className={cn(
                      "inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-[12px] font-bold transition",
                      active ? "bg-primary text-cream" : "text-foreground/75 hover:bg-surface"
                    )}
                    key={option}
                    onClick={() => setLayer(option)}
                    type="button"
                  >
                    {option === "map" ? "Map" : "Satellite"}
                  </button>
                )
              })}
            </div>

            <div className="absolute right-3 top-3 z-20 flex flex-col items-center gap-1.5">
              <div className="flex flex-col overflow-hidden rounded-xl border border-line bg-card/95 shadow-card backdrop-blur">
                <button
                  aria-label="Zoom in"
                  className="grid h-9 w-9 place-items-center text-foreground transition hover:bg-surface"
                  onClick={() => zoomBy(1)}
                  type="button"
                >
                  <Plus aria-hidden="true" className="h-4 w-4" />
                </button>
                <button
                  aria-label="Zoom out"
                  className="grid h-9 w-9 place-items-center border-t border-line text-foreground transition hover:bg-surface"
                  onClick={() => zoomBy(-1)}
                  type="button"
                >
                  <Minus aria-hidden="true" className="h-4 w-4" />
                </button>
              </div>
              <button
                aria-label="Recentre on the property"
                className={controlButtonClass}
                onClick={() => focusPlace(null)}
                title="Recentre on the property"
                type="button"
              >
                <Crosshair aria-hidden="true" className="h-4 w-4" />
              </button>
              <button
                aria-label="Show my current location"
                className={controlButtonClass}
                disabled={locating}
                onClick={locateUser}
                title="Show my current location"
                type="button"
              >
                {locating ? (
                  <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                ) : (
                  <LocateFixed aria-hidden="true" className="h-4 w-4" />
                )}
              </button>
              <button
                aria-label={isFullscreen ? "Exit full screen" : "View map full screen"}
                className={controlButtonClass}
                onClick={() => void toggleFullscreen()}
                title={isFullscreen ? "Exit full screen" : "View map full screen"}
                type="button"
              >
                {isFullscreen ? <Minimize aria-hidden="true" className="h-4 w-4" /> : <Maximize aria-hidden="true" className="h-4 w-4" />}
              </button>
            </div>

            <div className="pointer-events-none absolute bottom-3 left-3 z-20 flex flex-col items-start gap-1.5">
              <span className="hidden items-center gap-2 rounded-xl bg-card/90 px-3 py-1.5 text-[11.5px] font-semibold text-foreground shadow-card backdrop-blur sm:inline-flex">
                <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
                {privacy === "approximate" ? "Approximate area shown for privacy" : "Verified property location"}
              </span>
              <MapAttribution layer={layer} />
            </div>
          </>
        )}

        {variant === "card" && (
          <>
            <div className="pointer-events-none absolute bottom-2 left-2 z-20">
              <MapAttribution layer={layer} />
            </div>
            <div className="absolute bottom-3 right-3 z-20 flex flex-col overflow-hidden rounded-xl border border-line bg-card/95 shadow-card backdrop-blur">
            <button
              aria-label="Zoom in"
              className="grid h-9 w-9 place-items-center text-foreground transition hover:bg-surface"
              onClick={() => zoomBy(1)}
              type="button"
            >
              <Plus aria-hidden="true" className="h-4 w-4" />
            </button>
              <button
                aria-label="Zoom out"
                className="grid h-9 w-9 place-items-center border-t border-line text-foreground transition hover:bg-surface"
                onClick={() => zoomBy(-1)}
                type="button"
              >
                <Minus aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>
          </>
        )}
      </div>

      {variant === "view" && (
        <div className="mt-3 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[12px] font-semibold text-muted">
              Nearby amenities{places.length > 0 ? ` · ${places.length}` : ""}
            </p>
            <div className="flex items-center gap-2">
              {focusedPlace && (
                <button
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-2.5 text-[11.5px] font-semibold text-foreground hover:border-primary/50"
                  onClick={() => focusPlace(null)}
                  type="button"
                >
                  <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" /> Back to property
                </button>
              )}
              <a
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-3 text-[11.5px] font-bold text-cream transition hover:bg-deep"
                href={directionsUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                Get directions <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {places.length > 0 && (
            <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
              {places.map((place) => {
                const Icon = POI_ICONS[place.kind]
                const active = focusedPlace === place.name
                return (
                  <li key={place.name}>
                    <button
                      aria-pressed={active}
                      className={cn(
                        "flex w-full items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition",
                        active
                          ? "border-primary bg-brandsoft"
                          : "border-line bg-card hover:border-primary/40"
                      )}
                      onClick={() => focusPlace(active ? null : place.name)}
                      type="button"
                    >
                      <span
                        className={cn(
                          "grid h-8 w-8 shrink-0 place-items-center rounded-lg",
                          place.kind === "school" && "bg-infosoft text-info",
                          place.kind === "hospital" && "bg-dangersoft text-danger",
                          place.kind === "shopping" && "bg-goldsoft text-golddeep",
                          place.kind === "transport" && "bg-brandsoft text-primary"
                        )}
                      >
                        <Icon aria-hidden="true" className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[12.5px] font-semibold text-foreground">{place.name}</span>
                        <span className="block text-[11.5px] text-muted">
                          {POI_META[place.kind].label} · {formatDistance(place.meters)}
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-muted">
            <span>
              {privacy === "approximate"
                ? "The exact address is shared by the agent once a viewing is confirmed."
                : "Location verified against the title deed and the lister's coordinates."}
            </span>
            <span aria-live="polite" className="font-semibold text-foreground">
              {locationMessage}
            </span>
          </div>
        </div>
      )}

      {variant === "card" && privacy === "approximate" && (
        <p className="mt-2 text-[11.5px] text-muted">Approximate area shown — exact address is shared after a viewing is confirmed.</p>
      )}
    </div>
  )
}
