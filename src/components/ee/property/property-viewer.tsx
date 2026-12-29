"use client"

import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react"
import { Box, Compass, House, MapPin, SquarePlay, type LucideIcon } from "lucide-react"
import type {
  NearbyPlace,
  PanoramaScene,
  PropertyModel,
  PropertyPhoto,
  PropertyVideo,
} from "@/lib/property-details"
import { cn } from "@/lib/utils"
import { useTranslation } from "@/i18n-context"
import { DollhouseViewer } from "./dollhouse-viewer"
import { PanoramaViewer } from "./panorama-viewer"
import { PhotoGallery } from "./photo-gallery"
import { PropertyMap } from "./property-map"
import { VideoTour } from "./video-tour"

type ViewerMode = "home" | "3d" | "360" | "video" | "map"

interface ViewerTab {
  id: ViewerMode
  label: string
  icon: LucideIcon
}

const HASH_TO_MODE: Record<string, ViewerMode> = {
  home: "home",
  viewer: "home",
  "3d": "3d",
  tour: "360",
  "360": "360",
  video: "video",
  map: "map",
}

const ALL_TABS: ViewerTab[] = [
  { id: "home", label: "View Home", icon: House },
  { id: "3d", label: "3D View", icon: Box },
  { id: "360", label: "360° Tour", icon: Compass },
  { id: "video", label: "Video Tour", icon: SquarePlay },
  { id: "map", label: "Map View", icon: MapPin },
]

export interface PropertyViewerProps {
  title: string
  photos: PropertyPhoto[]
  model?: PropertyModel
  panoramas: PanoramaScene[]
  video?: PropertyVideo
  lat: number
  lng: number
  label: string
  privacy: "exact" | "approximate"
  nearby: NearbyPlace[]
}

export function PropertyViewer({
  title,
  photos,
  model,
  panoramas,
  video,
  lat,
  lng,
  label,
  privacy,
  nearby,
}: PropertyViewerProps) {
  // Only modes whose media has actually been uploaded are offered as viewing options.
  const modes = useMemo(
    () =>
      ALL_TABS.filter((tab) => {
        if (tab.id === "home") return photos.length > 0
        if (tab.id === "3d") return Boolean(model)
        if (tab.id === "360") return panoramas.length > 0
        if (tab.id === "video") return Boolean(video)
        return true
      }),
    [model, panoramas.length, photos.length, video]
  )

  const { t } = useTranslation()
  const [mode, setMode] = useState<ViewerMode>("home")
  const tabRefs = useRef<Partial<Record<ViewerMode, HTMLButtonElement | null>>>({})

  const scrollToViewer = useCallback(() => {
    document.getElementById("viewer")?.scrollIntoView({ behavior: "smooth", block: "start" })
  }, [])

  useEffect(() => {
    const applyHash = () => {
      const hash = window.location.hash.replace("#", "").toLowerCase()
      const next = HASH_TO_MODE[hash]
      if (!next || !modes.some((tab) => tab.id === next)) return
      setMode(next)
      if (hash in HASH_TO_MODE && hash !== "home" && hash !== "viewer") scrollToViewer()
    }
    applyHash()
    const onCustom = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail
      const next = modes.find((tab) => tab.id === detail)
      if (!next) return
      setMode(next.id)
      scrollToViewer()
    }
    window.addEventListener("hashchange", applyHash)
    window.addEventListener("ee:view-mode", onCustom as EventListener)
    return () => {
      window.removeEventListener("hashchange", applyHash)
      window.removeEventListener("ee:view-mode", onCustom as EventListener)
    }
  }, [modes, scrollToViewer])

  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return
    event.preventDefault()
    let nextIndex = index
    if (event.key === "ArrowRight") nextIndex = (index + 1) % modes.length
    if (event.key === "ArrowLeft") nextIndex = (index - 1 + modes.length) % modes.length
    if (event.key === "Home") nextIndex = 0
    if (event.key === "End") nextIndex = modes.length - 1
    const nextMode = modes[nextIndex]
    setMode(nextMode.id)
    tabRefs.current[nextMode.id]?.focus()
  }

  const activeTab = modes.find((tab) => tab.id === mode) ?? modes[0]

  return (
    <section aria-label="Property viewing options" className="min-w-0 scroll-mt-24" id="viewer">
      <div className="rounded-2xl border border-line bg-card p-1.5 shadow-card">
        <div
          aria-label="Property viewing options"
          className="no-scrollbar flex gap-1 overflow-x-auto"
          role="tablist"
        >
          {modes.map((tab, index) => {
            const active = activeTab?.id === tab.id
            const Icon = tab.icon
            return (
              <button
                aria-controls="viewer-panel"
                aria-selected={active}
                className={cn(
                  "inline-flex h-11 min-w-[128px] flex-1 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-3 text-[13px] font-bold transition",
                  active
                    ? "bg-primary text-cream shadow-pill"
                    : "text-foreground/75 hover:bg-surface hover:text-foreground"
                )}
                id={`viewer-tab-${tab.id}`}
                key={tab.id}
                onClick={() => setMode(tab.id)}
                onKeyDown={(event) => onTabKeyDown(event, index)}
                ref={(element) => {
                  tabRefs.current[tab.id] = element
                }}
                role="tab"
                tabIndex={active ? 0 : -1}
                type="button"
              >
                <Icon aria-hidden="true" className="h-[17px] w-[17px]" strokeWidth={active ? 2.3 : 1.9} />
                {tab.id === "home"
                  ? t("pdTabHome")
                  : tab.id === "3d"
                    ? t("pdTab3d")
                    : tab.id === "360"
                      ? t("pdTab360")
                      : tab.id === "video"
                        ? t("pdTabVideo")
                        : t("pdTabMap")}
              </button>
            )
          })}
        </div>
      </div>

      <div
        aria-labelledby={activeTab ? `viewer-tab-${activeTab.id}` : undefined}
        className="mt-3"
        id="viewer-panel"
        role="tabpanel"
      >
        {activeTab?.id === "home" && <PhotoGallery photos={photos} />}
        {activeTab?.id === "3d" && model && <DollhouseViewer model={model} />}
        {activeTab?.id === "360" && <PanoramaViewer scenes={panoramas} />}
        {activeTab?.id === "video" && video && <VideoTour title={title} video={video} />}
        {activeTab?.id === "map" && (
          <PropertyMap
            key={`${lat}-${lng}`}
            label={label}
            lat={lat}
            lng={lng}
            nearby={nearby}
            privacy={privacy}
            variant="view"
          />
        )}
      </div>
    </section>
  )
}
