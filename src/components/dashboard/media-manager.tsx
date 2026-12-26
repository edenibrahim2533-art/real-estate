"use client"

import { useRef, useState } from "react"
import { Compass, ImagePlus, Loader2, Plus, Trash2, Upload, Video } from "lucide-react"
import { uploadFile } from "@/lib/api"
import { useTranslation } from "@/i18n-context"
import type { PanoramaScene, PropertyVideo } from "@/lib/property-details"

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"]
const VIDEO_TYPES = ["video/mp4", "video/webm"]
const MAX_IMAGES = 20
const MAX_PANORAMAS = 12
const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const MAX_VIDEO_BYTES = 60 * 1024 * 1024

interface MediaManagerProps {
  images: string[]
  onImagesChange: (next: string[]) => void
  panoramas: PanoramaScene[]
  onPanoramasChange: (next: PanoramaScene[]) => void
  video: PropertyVideo | null
  onVideoChange: (next: PropertyVideo | null) => void
  token?: string
}

type BusyTask = "images" | "panoramas" | "video" | "poster" | null

function readVideoMeta(file: File): Promise<{ duration: number; height: number }> {
  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file)
    const element = document.createElement("video")
    element.preload = "metadata"
    element.muted = true
    const finish = (meta: { duration: number; height: number }) => {
      URL.revokeObjectURL(objectUrl)
      resolve(meta)
    }
    element.onloadedmetadata = () =>
      finish({
        duration: Number.isFinite(element.duration) ? Math.round(element.duration) : 0,
        height: element.videoHeight || 0,
      })
    element.onerror = () => finish({ duration: 0, height: 0 })
    element.src = objectUrl
  })
}

export function MediaManager({
  images,
  onImagesChange,
  panoramas,
  onPanoramasChange,
  video,
  onVideoChange,
  token,
}: MediaManagerProps) {
  const { t } = useTranslation()
  const [busy, setBusy] = useState<BusyTask>(null)
  const [error, setError] = useState("")
  const [urlInput, setUrlInput] = useState("")
  const imageInputRef = useRef<HTMLInputElement>(null)
  const panoramaInputRef = useRef<HTMLInputElement>(null)
  const posterInputRef = useRef<HTMLInputElement>(null)
  const videoInputRef = useRef<HTMLInputElement>(null)

  const existingQuality = video?.qualities[0]
  // Poster and video can be uploaded in parallel, so partial updates merge through a ref
  // instead of component state that may be stale between awaits.
  const draftRef = useRef({
    src: existingQuality?.src ?? "",
    poster: video?.poster ?? "",
    height: existingQuality?.height ?? 720,
    sizeMb: existingQuality?.sizeMb ?? 0,
    durationSeconds: video?.durationSeconds ?? 0,
  })
  const [draft, setDraft] = useState(draftRef.current)
  const { src: videoSrc, poster, height: videoHeight, sizeMb: videoSizeMb, durationSeconds } = draft

  const commitVideo = (patch: Partial<typeof draftRef.current>) => {
    const next = { ...draftRef.current, ...patch }
    draftRef.current = next
    setDraft(next)
    if (!next.src || !next.poster) {
      onVideoChange(null)
      return
    }
    onVideoChange({
      poster: next.poster,
      durationSeconds: next.durationSeconds,
      qualities: [
        {
          label: next.height >= 1080 ? "1080p" : next.height >= 720 ? "720p" : "SD",
          src: next.src,
          height: next.height || 720,
          sizeMb: next.sizeMb,
        },
      ],
    })
  }

  const uploadImages = async (files: FileList | null) => {
    if (!files?.length) return
    setError("")
    const room = MAX_IMAGES - images.length
    if (room <= 0) {
      setError(t("mediaLimitError"))
      return
    }
    setBusy("images")
    try {
      const uploaded: string[] = []
      for (const file of Array.from(files).slice(0, room)) {
        if (!IMAGE_TYPES.includes(file.type)) {
          setError(t("imageTypeError"))
          continue
        }
        if (file.size > MAX_IMAGE_BYTES) {
          setError(t("imageSizeError"))
          continue
        }
        const result = await uploadFile(file, "listing", token)
        uploaded.push(result.url)
      }
      if (uploaded.length) onImagesChange([...images, ...uploaded])
    } catch (err) {
      setError(err instanceof Error ? err.message : t("uploadFailed"))
    } finally {
      setBusy(null)
    }
  }

  const uploadPanoramas = async (files: FileList | null) => {
    if (!files?.length) return
    setError("")
    const room = MAX_PANORAMAS - panoramas.length
    if (room <= 0) {
      setError(t("panoramaLimitError"))
      return
    }
    setBusy("panoramas")
    try {
      const added: PanoramaScene[] = []
      for (const file of Array.from(files).slice(0, room)) {
        if (!IMAGE_TYPES.includes(file.type)) {
          setError(t("imageTypeError"))
          continue
        }
        if (file.size > MAX_IMAGE_BYTES) {
          setError(t("imageSizeError"))
          continue
        }
        const result = await uploadFile(file, "tour", token)
        added.push({
          id: `pano-${Date.now()}-${added.length}`,
          label: file.name.replace(/\.[^.]+$/, "").slice(0, 60) || "360° view",
          image: result.url,
          hotspots: [],
        })
      }
      if (added.length) onPanoramasChange([...panoramas, ...added])
    } catch (err) {
      setError(err instanceof Error ? err.message : t("uploadFailed"))
    } finally {
      setBusy(null)
    }
  }

  const uploadVideoFile = async (files: FileList | null) => {
    const file = files?.[0]
    if (!file) return
    setError("")
    if (!VIDEO_TYPES.includes(file.type)) {
      setError(t("videoTypeError"))
      return
    }
    if (file.size > MAX_VIDEO_BYTES) {
      setError(t("videoLimitError"))
      return
    }
    setBusy("video")
    try {
      const meta = await readVideoMeta(file)
      const result = await uploadFile(file, "video", token)
      commitVideo({
        src: result.url,
        height: meta.height,
        sizeMb: Math.round((file.size / (1024 * 1024)) * 10) / 10,
        durationSeconds: meta.duration,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : t("uploadFailed"))
    } finally {
      setBusy(null)
    }
  }

  const uploadPoster = async (files: FileList | null) => {
    const file = files?.[0]
    if (!file) return
    setError("")
    if (!IMAGE_TYPES.includes(file.type)) {
      setError(t("imageTypeError"))
      return
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setError(t("imageSizeError"))
      return
    }
    setBusy("poster")
    try {
      const result = await uploadFile(file, "tour", token)
      commitVideo({ poster: result.url })
    } catch (err) {
      setError(err instanceof Error ? err.message : t("uploadFailed"))
    } finally {
      setBusy(null)
    }
  }

  const addImageUrl = () => {
    const value = urlInput.trim()
    if (!value) return
    if (!/^https?:\/\//i.test(value) && !value.startsWith("/")) {
      setError(t("imageUrlError"))
      return
    }
    if (images.length >= MAX_IMAGES) {
      setError(t("mediaLimitError"))
      return
    }
    setError("")
    onImagesChange([...images, value])
    setUrlInput("")
  }

  const uploadButtonClass =
    "inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-4 text-xs font-bold text-secondary transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-60"

  return (
    <div className="grid gap-4">
      {error && (
        <p role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          {error}
        </p>
      )}

      <section className="rounded-3xl border border-line/80 bg-card p-4 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-secondary">{t("mediaPhotosTitle")}</h3>
            <p className="mt-0.5 text-[11px] leading-5 text-muted">{t("mediaPhotosHint")}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={busy !== null || images.length >= MAX_IMAGES}
              onClick={() => imageInputRef.current?.click()}
              className={uploadButtonClass}
            >
              {busy === "images" ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
              {busy === "images" ? t("uploading") : t("uploadPhotos")}
            </button>
            <input
              id="listing-photo-input"
              ref={imageInputRef}
              type="file"
              accept={IMAGE_TYPES.join(",")}
              multiple
              className="hidden"
              onChange={async (event) => {
                const input = event.currentTarget
                await uploadImages(input.files)
                input.value = ""
              }}
            />
          </div>
        </div>

        {images.length > 0 && (
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {images.map((src, index) => (
              <li key={`${src}-${index}`} className="relative overflow-hidden rounded-xl border border-border bg-surface">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="h-24 w-full object-cover" />
                <button
                  type="button"
                  aria-label={`${t("removeImage")} ${index + 1}`}
                  onClick={() => onImagesChange(images.filter((_, itemIndex) => itemIndex !== index))}
                  className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-secondary/80 text-white transition-colors hover:bg-secondary"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
                {index === 0 && (
                  <span className="absolute bottom-1.5 left-1.5 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-white">
                    {t("coverPhoto")}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="listing-image-url">
            {t("addImageUrl")}
          </label>
          <input
            id="listing-image-url"
            value={urlInput}
            onChange={(event) => setUrlInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault()
                addImageUrl()
              }
            }}
            placeholder={t("addImageUrl")}
            className="h-10 min-w-0 flex-1 rounded-xl border border-border bg-card px-3.5 text-sm text-secondary outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
          <button type="button" onClick={addImageUrl} className={uploadButtonClass}>
            <Plus className="h-4 w-4" /> {t("addUrl")}
          </button>
        </div>
      </section>

      <section className="rounded-3xl border border-line/80 bg-card p-4 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-secondary">
              <Compass className="h-4 w-4 text-primary" /> {t("panoramasTitle")}
            </h3>
            <p className="mt-0.5 text-[11px] leading-5 text-muted">{t("panoramasHint")}</p>
          </div>
          <button
            type="button"
            disabled={busy !== null || panoramas.length >= MAX_PANORAMAS}
            onClick={() => panoramaInputRef.current?.click()}
            className={uploadButtonClass}
          >
            {busy === "panoramas" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            {busy === "panoramas" ? t("uploading") : t("uploadPanoramas")}
          </button>
          <input
            id="listing-panorama-input"
            ref={panoramaInputRef}
            type="file"
            accept={IMAGE_TYPES.join(",")}
            multiple
            className="hidden"
            onChange={async (event) => {
              const input = event.currentTarget
              await uploadPanoramas(input.files)
              input.value = ""
            }}
          />
        </div>

        {panoramas.length === 0 ? (
          <p className="mt-3 rounded-xl border border-dashed border-border px-4 py-3 text-[11.5px] text-muted">
            {t("panoramaEmpty")}
          </p>
        ) : (
          <ul className="mt-4 grid gap-2">
            {panoramas.map((scene, index) => (
              <li key={scene.id} className="flex items-center gap-3 rounded-xl border border-border bg-surface p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={scene.image} alt="" className="h-12 w-20 shrink-0 rounded-lg object-cover" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-bold text-secondary">{scene.label}</span>
                  <span className="block text-[11px] text-muted">{t("panoramaSceneLabel")}</span>
                </span>
                <button
                  type="button"
                  aria-label={`${t("removePanorama")} ${index + 1}`}
                  onClick={() => onPanoramasChange(panoramas.filter((item) => item.id !== scene.id))}
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-card hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-3xl border border-line/80 bg-card p-4 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-secondary">
              <Video className="h-4 w-4 text-primary" /> {t("videoTitle")}
            </h3>
            <p className="mt-0.5 text-[11px] leading-5 text-muted">{t("videoHint")}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busy !== null}
              onClick={() => posterInputRef.current?.click()}
              className={uploadButtonClass}
            >
              {busy === "poster" ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
              {busy === "poster" ? t("uploading") : t("uploadPoster")}
            </button>
            <button
              type="button"
              disabled={busy !== null}
              onClick={() => videoInputRef.current?.click()}
              className={uploadButtonClass}
            >
              {busy === "video" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              {busy === "video" ? t("uploading") : t("uploadVideoFile")}
            </button>
          </div>
          <input
            id="listing-poster-input"
            ref={posterInputRef}
            type="file"
            accept={IMAGE_TYPES.join(",")}
            className="hidden"
            onChange={async (event) => {
              const input = event.currentTarget
              await uploadPoster(input.files)
              input.value = ""
            }}
          />
          <input
            id="listing-video-input"
            ref={videoInputRef}
            type="file"
            accept={VIDEO_TYPES.join(",")}
            className="hidden"
            onChange={async (event) => {
              const input = event.currentTarget
              await uploadVideoFile(input.files)
              input.value = ""
            }}
          />
        </div>

        {!videoSrc && !poster ? (
          <p className="mt-3 rounded-xl border border-dashed border-border px-4 py-3 text-[11.5px] text-muted">
            {t("videoEmpty")}
          </p>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-[200px_1fr]">
            <div className="overflow-hidden rounded-xl border border-border bg-surface">
              {poster ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={poster} alt="" className="h-28 w-full object-cover" />
              ) : (
                <div className="grid h-28 place-items-center text-[11px] text-muted">{t("videoPosterMissing")}</div>
              )}
            </div>
            <div className="flex flex-col justify-between gap-2">
              <div className="text-xs text-secondary">
                <p className="font-bold">{videoSrc ? t("videoReady") : t("videoFileMissing")}</p>
                {videoSrc && (
                  <p className="mt-0.5 text-[11px] text-muted">
                    {t("videoDetails", {
                      duration: durationSeconds,
                      height: videoHeight || 720,
                      size: videoSizeMb,
                    })}
                  </p>
                )}
                {videoSrc && !poster && <p className="mt-1 text-[11px] font-semibold text-rose-600">{t("videoNeedsPoster")}</p>}
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => commitVideo({ src: "", poster: "" })}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border px-3 text-xs font-bold text-secondary transition-colors hover:border-rose-300 hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" /> {t("removeVideo")}
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
