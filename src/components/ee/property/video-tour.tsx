"use client"

import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react"
import { Loader2, Maximize, Minimize, Pause, Play, RotateCcw, Video, Volume2, VolumeX } from "lucide-react"
import type { PropertyVideo } from "@/lib/property-details"
import { cn } from "@/lib/utils"
import { StageButton, StagePill, formatClock, useFullscreen } from "./media-utils"

const SPEEDS = [1, 1.25, 1.5, 2]

type ConnectionLike = { saveData?: boolean; effectiveType?: string }

export function VideoTour({ video, title }: { video: PropertyVideo; title: string }) {
  const stageRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const pendingRef = useRef<{ time: number; play: boolean } | null>(null)
  const [quality, setQuality] = useState<string>("auto")
  const [playing, setPlaying] = useState(false)
  const [current, setCurrent] = useState(0)
  const [duration, setDuration] = useState(video.durationSeconds)
  const [muted, setMuted] = useState(false)
  const [volume, setVolume] = useState(1)
  const [speed, setSpeed] = useState(1)
  const [buffering, setBuffering] = useState(true)
  const [failed, setFailed] = useState(false)
  const [connectionNote, setConnectionNote] = useState<string | null>(null)
  const { isFullscreen, toggleFullscreen } = useFullscreen(stageRef)

  const sortedQualities = useMemo(() => [...video.qualities].sort((a, b) => b.height - a.height), [video.qualities])

  const autoChoice = useMemo(() => {
    if (typeof navigator === "undefined") return sortedQualities[0]
    const connection = (navigator as Navigator & { connection?: ConnectionLike }).connection
    const constrained = Boolean(connection?.saveData) || /(^|-)2g|3g/.test(connection?.effectiveType ?? "")
    return constrained ? sortedQualities[sortedQualities.length - 1] : sortedQualities[0]
  }, [sortedQualities])

  const activeQuality =
    quality === "auto" ? autoChoice : sortedQualities.find((entry) => entry.label === quality) ?? autoChoice
  const source = activeQuality?.src

  useEffect(() => {
    if (typeof navigator === "undefined") return
    const connection = (navigator as Navigator & { connection?: ConnectionLike }).connection
    if (connection?.saveData) setConnectionNote("Data saver is on — streaming the lighter file.")
    else if (/(^|-)2g|3g/.test(connection?.effectiveType ?? "")) {
      setConnectionNote("Slow connection detected — streaming the lighter file.")
    }
  }, [])

  useEffect(() => {
    const element = videoRef.current
    if (!element || !source) return
    const pending = pendingRef.current
    pendingRef.current = null
    setBuffering(true)
    setFailed(false)
    element.src = source
    element.load()
    const onLoaded = () => {
      setDuration(Number.isFinite(element.duration) && element.duration > 0 ? element.duration : video.durationSeconds)
      if (pending) {
        element.currentTime = Math.min(pending.time, element.duration || pending.time)
        if (pending.play) void element.play().catch(() => setFailed(true))
      }
    }
    element.addEventListener("loadedmetadata", onLoaded, { once: true })
    return () => element.removeEventListener("loadedmetadata", onLoaded)
  }, [source, video.durationSeconds])

  useEffect(() => {
    const element = videoRef.current
    if (element) element.playbackRate = speed
  }, [speed])

  useEffect(() => {
    const element = videoRef.current
    if (!element) return
    element.volume = volume
    element.muted = muted
  }, [volume, muted])

  const togglePlay = useCallback(() => {
    const element = videoRef.current
    if (!element) return
    if (element.paused) void element.play().catch(() => setFailed(true))
    else element.pause()
  }, [])

  const changeQuality = (next: string) => {
    const element = videoRef.current
    if (element) pendingRef.current = { time: element.currentTime, play: !element.paused }
    setQuality(next)
  }

  const seekBy = (delta: number) => {
    const element = videoRef.current
    if (!element) return
    element.currentTime = Math.max(0, Math.min(duration, element.currentTime + delta))
  }

  const onStageKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement
    if (target.tagName === "INPUT" || target.tagName === "SELECT" || target.tagName === "BUTTON") return
    if (event.key === " " || event.key.toLowerCase() === "k") {
      event.preventDefault()
      togglePlay()
    } else if (event.key === "ArrowRight") {
      event.preventDefault()
      seekBy(5)
    } else if (event.key === "ArrowLeft") {
      event.preventDefault()
      seekBy(-5)
    } else if (event.key.toLowerCase() === "m") {
      setMuted((value) => !value)
    } else if (event.key.toLowerCase() === "f") {
      void toggleFullscreen()
    }
  }

  const progress = duration > 0 ? Math.min(100, (current / duration) * 100) : 0

  return (
    <div>
      <div
        aria-label={`${title} video tour`}
        className="ee-stage relative h-[280px] overflow-hidden rounded-2xl border border-line bg-black sm:h-[380px] lg:h-[420px] xl:h-[460px]"
        data-fullscreen={isFullscreen ? "true" : undefined}
        onKeyDown={onStageKeyDown}
        ref={stageRef}
        tabIndex={0}
      >
        {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
        <video
          className="absolute inset-0 h-full w-full object-cover"
          onCanPlay={() => setBuffering(false)}
          onClick={togglePlay}
          onDoubleClick={() => void toggleFullscreen()}
          onEnded={() => {
            setPlaying(false)
            setCurrent(duration)
          }}
          onError={() => {
            setFailed(true)
            setBuffering(false)
          }}
          onPause={() => setPlaying(false)}
          onPlay={() => setPlaying(true)}
          onPlaying={() => setBuffering(false)}
          onTimeUpdate={(event) => setCurrent(event.currentTarget.currentTime)}
          onWaiting={() => setBuffering(true)}
          playsInline
          poster={video.poster}
          preload="metadata"
          ref={videoRef}
        />

        {!playing && !buffering && !failed && (
          <button
            aria-label="Play video tour"
            className="absolute inset-0 z-10 grid place-items-center bg-black/25 transition hover:bg-black/35"
            onClick={togglePlay}
            type="button"
          >
            <span className="grid h-16 w-16 place-items-center rounded-full bg-cream/95 text-deep shadow-lift transition hover:scale-105">
              <Play aria-hidden="true" className="ml-1 h-7 w-7 fill-current" />
            </span>
          </button>
        )}

        {buffering && !failed && (
          <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-black/50 text-white backdrop-blur">
              <Loader2 aria-hidden="true" className="h-6 w-6 animate-spin" />
            </span>
          </div>
        )}

        {failed && (
          <div className="absolute inset-0 z-30 grid place-items-center bg-[#0b1512]/90 p-6 text-center">
            <div>
              <p className="text-[14px] font-bold text-white">The video tour could not be played</p>
              <p className="mt-1 max-w-sm text-[12.5px] leading-5 text-white/65">
                Your connection may have dropped. Retry, or choose the lighter 360p version below.
              </p>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                <button
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-gold px-3.5 text-[12.5px] font-bold text-deep"
                  onClick={() => {
                    const element = videoRef.current
                    if (element) {
                      setFailed(false)
                      setBuffering(true)
                      element.load()
                    }
                  }}
                  type="button"
                >
                  <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" /> Retry video
                </button>
                {sortedQualities.length > 1 && quality !== sortedQualities[sortedQualities.length - 1].label && (
                  <button
                    className="inline-flex h-9 items-center rounded-xl border border-white/25 px-3.5 text-[12.5px] font-semibold text-white"
                    onClick={() => changeQuality(sortedQualities[sortedQualities.length - 1].label)}
                    type="button"
                  >
                    Use {sortedQualities[sortedQualities.length - 1].label}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-2 p-3 sm:p-4">
          <StagePill>
            <Video aria-hidden="true" className="h-4 w-4 text-white/85" />
            Video Tour <span className="text-white/50">·</span> {formatClock(duration)}
          </StagePill>
          <div className="flex flex-col items-end gap-1.5">
            <StagePill>{activeQuality?.label}</StagePill>
            {quality === "auto" && connectionNote && (
              <span className="rounded-lg bg-gold/90 px-2.5 py-1 text-[10.5px] font-bold text-deep">{connectionNote}</span>
            )}
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/90 via-black/50 to-transparent px-3 pb-3 pt-12 sm:px-4 sm:pb-4">
          <label className="sr-only" htmlFor="video-progress">
            Video progress
          </label>
          <input
            aria-valuetext={`${formatClock(current)} of ${formatClock(duration)}`}
            className="ee-progress h-1.5 w-full cursor-pointer accent-[#d6a441]"
            id="video-progress"
            max={duration || 1}
            min={0}
            onChange={(event) => {
              const next = Number(event.target.value)
              setCurrent(next)
              if (videoRef.current) videoRef.current.currentTime = next
            }}
            step={0.1}
            style={{ background: `linear-gradient(to right, #d6a441 ${progress}%, rgba(255,255,255,0.28) ${progress}%)` }}
            type="range"
            value={Math.min(current, duration || 0)}
          />
          <div className="mt-2 flex items-center gap-2 text-white">
            <button
              aria-label={playing ? "Pause video" : "Play video"}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/15 transition hover:bg-white/25"
              onClick={togglePlay}
              type="button"
            >
              {playing ? <Pause aria-hidden="true" className="h-4 w-4 fill-current" /> : <Play aria-hidden="true" className="ml-0.5 h-4 w-4 fill-current" />}
            </button>
            <span className="shrink-0 text-[11.5px] font-semibold tabular-nums text-white/85">
              {formatClock(current)} / {formatClock(duration)}
            </span>
            <span className="flex-1" />
            <StageButton
              className="hidden sm:grid"
              label={muted ? "Unmute video" : "Mute video"}
              onClick={() => setMuted((value) => !value)}
            >
              {muted || volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </StageButton>
            <label className="hidden items-center lg:flex">
              <span className="sr-only">Video volume</span>
              <input
                aria-label="Video volume"
                className="h-1 w-20 cursor-pointer accent-[#d6a441]"
                max={1}
                min={0}
                onChange={(event) => {
                  setVolume(Number(event.target.value))
                  if (muted) setMuted(false)
                }}
                step={0.05}
                type="range"
                value={muted ? 0 : volume}
              />
            </label>
            <button
              aria-label={`Playback speed ${speed}x. Change speed`}
              className="h-9 shrink-0 rounded-xl bg-white/15 px-2.5 text-[11.5px] font-bold tabular-nums transition hover:bg-white/25"
              onClick={() => setSpeed(SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length])}
              type="button"
            >
              {speed}×
            </button>
            <label className="shrink-0">
              <span className="sr-only">Video quality</span>
              <select
                aria-label="Video quality"
                className="h-9 rounded-xl border-0 bg-white/15 px-2 text-[11.5px] font-semibold text-white outline-none transition hover:bg-white/25"
                onChange={(event) => changeQuality(event.target.value)}
                value={quality}
              >
                <option className="text-foreground" value="auto">
                  Auto ({autoChoice?.height}p)
                </option>
                {sortedQualities.map((entry) => (
                  <option className="text-foreground" key={entry.label} value={entry.label}>
                    {entry.label}
                  </option>
                ))}
              </select>
            </label>
            <StageButton
              label={isFullscreen ? "Exit full screen" : "View full screen"}
              onClick={() => void toggleFullscreen()}
            >
              {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
            </StageButton>
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-muted">
        <span className="font-semibold text-foreground">Interior walkthrough</span>
        <span>Living &amp; Dining · Kitchen · Bedroom · Bathroom · Balcony · Exterior</span>
        <span className="ml-auto inline-flex items-center gap-1.5 font-semibold">
          <span className={cn("h-2 w-2 rounded-full", buffering ? "bg-gold" : "bg-ok")} aria-hidden="true" />
          {activeQuality ? `${activeQuality.label} · ${activeQuality.sizeMb} MB` : "Streaming"}
        </span>
      </div>
    </div>
  )
}
