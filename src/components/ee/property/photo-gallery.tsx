"use client"

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react"
import { ChevronLeft, ChevronRight, Hand, Images, Maximize, Minimize, Minus, Plus } from "lucide-react"
import { useTranslation } from "@/i18n-context"
import type { PropertyPhoto } from "@/lib/property-details"
import { cn } from "@/lib/utils"
import { StageButton, StageHint, StagePill, useFullscreen } from "./media-utils"

const MIN_ZOOM = 1
const MAX_ZOOM = 2.6

interface DragState {
  pointerId: number
  startX: number
  startY: number
  originX: number
  originY: number
}

export function PhotoGallery({ photos }: { photos: PropertyPhoto[] }) {
  const { t } = useTranslation()
  const [index, setIndex] = useState(0)
  const [zoom, setZoom] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)
  const stageRef = useRef<HTMLDivElement>(null)
  const stripRef = useRef<HTMLDivElement>(null)
  const activeThumbRef = useRef<HTMLButtonElement>(null)
  const dragRef = useRef<DragState | null>(null)
  const { isFullscreen, toggleFullscreen } = useFullscreen(stageRef)

  const count = photos.length
  const photo = photos[index]

  const clampOffset = useCallback((x: number, y: number, scale: number) => {
    const element = stageRef.current
    if (!element || scale <= 1) return { x: 0, y: 0 }
    const maxX = (element.clientWidth * (scale - 1)) / 2
    const maxY = (element.clientHeight * (scale - 1)) / 2
    return { x: Math.max(-maxX, Math.min(maxX, x)), y: Math.max(-maxY, Math.min(maxY, y)) }
  }, [])

  const go = useCallback(
    (next: number) => {
      if (count === 0) return
      setIndex(((next % count) + count) % count)
      setZoom(1)
      setOffset({ x: 0, y: 0 })
    },
    [count]
  )

  const stepZoom = useCallback(
    (delta: number) => {
      setZoom((current) => {
        const next = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number((current + delta).toFixed(2))))
        if (next <= 1) setOffset({ x: 0, y: 0 })
        else setOffset((value) => clampOffset(value.x, value.y, next))
        return next
      })
    },
    [clampOffset]
  )

  useEffect(() => {
    const strip = stripRef.current
    const active = activeThumbRef.current
    if (!strip || !active) return
    strip.scrollTo({ left: active.offsetLeft - strip.clientWidth / 2 + active.clientWidth / 2, behavior: "smooth" })
  }, [index])

  if (!photo) return null

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: offset.x,
      originY: offset.y,
    }
    setDragging(true)
  }

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    if (zoom > 1) {
      const next = clampOffset(
        drag.originX + (event.clientX - drag.startX),
        drag.originY + (event.clientY - drag.startY),
        zoom
      )
      setOffset(next)
    }
  }

  const endDrag = (event: PointerEvent<HTMLDivElement>, cancelled = false) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    dragRef.current = null
    setDragging(false)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    if (cancelled || zoom > 1) return
    const dx = event.clientX - drag.startX
    const dy = event.clientY - drag.startY
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) go(index + (dx < 0 ? 1 : -1))
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault()
      go(index + 1)
    } else if (event.key === "ArrowLeft") {
      event.preventDefault()
      go(index - 1)
    } else if (event.key === "+" || event.key === "=") {
      event.preventDefault()
      stepZoom(0.35)
    } else if (event.key === "-") {
      event.preventDefault()
      stepZoom(-0.35)
    } else if (event.key === "0") {
      setZoom(1)
      setOffset({ x: 0, y: 0 })
    } else if (event.key.toLowerCase() === "f") {
      void toggleFullscreen()
    }
  }

  const scrollStrip = (direction: 1 | -1) => {
    stripRef.current?.scrollBy({ left: direction * 300, behavior: "smooth" })
  }

  return (
    <div>
      <div
        aria-label={t("galleryPhotoAlt", { room: photo.room, index: index + 1, count })}
        aria-roledescription="carousel"
        className="ee-stage relative h-[280px] touch-pan-y overflow-hidden rounded-2xl border border-line bg-[#0d241c] sm:h-[380px] lg:h-[420px] xl:h-[460px]"
        data-fullscreen={isFullscreen ? "true" : undefined}
        onKeyDown={onKeyDown}
        ref={stageRef}
        role="group"
        tabIndex={0}
      >
        <div
          className="absolute inset-0 touch-none select-none"
          style={{ cursor: zoom > 1 ? (dragging ? "grabbing" : "grab") : "pointer" }}
          onDoubleClick={() => {
            setZoom(zoom > 1 ? 1 : 2)
            setOffset({ x: 0, y: 0 })
          }}
          onPointerCancel={(event) => endDrag(event, true)}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={(event) => endDrag(event)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt={photo.alt}
            className="pointer-events-none h-full w-full animate-[media-fade_.45s_ease] object-cover will-change-transform"
            draggable={false}
            key={photo.id}
            src={photo.src}
            style={{
              transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${zoom})`,
              transition: dragRef.current ? "none" : "transform .3s cubic-bezier(.22,1,.36,1)",
            }}
          />
        </div>

        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3 sm:p-4">
          <StagePill>
            <Images aria-hidden="true" className="h-4 w-4 text-white/85" />
            {photo.room}
          </StagePill>
          <StagePill className="tabular-nums">
            {index + 1} / {count}
          </StagePill>
        </div>

        {count > 1 && (
          <>
            <StageButton
              className="absolute left-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 sm:grid"
              label={t("galleryPrevPhoto")}
              onClick={() => go(index - 1)}
            >
              <ChevronLeft className="h-5 w-5" />
            </StageButton>
            <StageButton
              className="absolute right-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 sm:grid"
              label={t("galleryNextPhoto")}
              onClick={() => go(index + 1)}
            >
              <ChevronRight className="h-5 w-5" />
            </StageButton>
          </>
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-3 sm:p-4">
          <StageHint className="hidden md:inline-flex">
            <Hand aria-hidden="true" className="h-4 w-4" />
            {t("galleryDesktopHint")}
          </StageHint>
          <StageHint className="md:hidden">
            <Hand aria-hidden="true" className="h-4 w-4" />
            {t("galleryMobileHint")}
          </StageHint>
          <div className="pointer-events-auto flex items-center gap-1.5">
            <StageButton disabled={zoom <= MIN_ZOOM} label={t("galleryZoomOut")} onClick={() => stepZoom(-0.35)}>
              <Minus className="h-4 w-4" />
            </StageButton>
            <StageButton disabled={zoom >= MAX_ZOOM} label={t("galleryZoomIn")} onClick={() => stepZoom(0.35)}>
              <Plus className="h-4 w-4" />
            </StageButton>
            <StageButton label={isFullscreen ? t("galleryExitFullScreen") : t("galleryFullScreen")} onClick={() => void toggleFullscreen()}>
              {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
            </StageButton>
          </div>
        </div>

        <span className="sr-only" aria-live="polite">
          {`${photo.room}, photo ${index + 1} of ${count}`}
        </span>
      </div>

      {count > 1 && (
        <div className="mt-3 flex items-center gap-2">
          <button
            aria-label={t("galleryThumbsBack")}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-card text-foreground transition hover:border-primary/50 hover:text-primary"
            onClick={() => scrollStrip(-1)}
            type="button"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="no-scrollbar flex flex-1 snap-x gap-2.5 overflow-x-auto scroll-smooth py-0.5" ref={stripRef}>
            {photos.map((item, itemIndex) => {
              const active = itemIndex === index
              return (
                <button
                  aria-label={t("galleryShowPhoto", { room: item.room })}
                  aria-pressed={active}
                  className={cn(
                    "relative h-[62px] w-[92px] shrink-0 snap-start overflow-hidden rounded-xl border-2 transition sm:h-[72px] sm:w-[114px]",
                    active
                      ? "border-primary ring-2 ring-primary/20"
                      : "border-line opacity-80 hover:border-primary/40 hover:opacity-100"
                  )}
                  key={item.id}
                  onClick={() => go(itemIndex)}
                  ref={active ? activeThumbRef : undefined}
                  type="button"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img alt="" className="h-full w-full object-cover" src={item.src} />
                </button>
              )
            })}
          </div>
          <button
            aria-label={t("galleryThumbsForward")}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-card text-foreground transition hover:border-primary/50 hover:text-primary"
            onClick={() => scrollStrip(1)}
            type="button"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  )
}
