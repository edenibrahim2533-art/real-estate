"use client"

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react"
import * as THREE from "three"
import { ArrowUpRight, Compass, Hand, Loader2, Maximize, Minimize, Minus, Plus, RotateCcw, Smartphone } from "lucide-react"
import type { PanoramaHotspot, PanoramaScene } from "@/lib/property-details"
import { cn } from "@/lib/utils"
import { StageButton, StageHint, StagePill, useFullscreen } from "./media-utils"

const MIN_FOV = 38
const MAX_FOV = 96
const DEFAULT_FOV = 72

const clampFov = (value: number) => Math.max(MIN_FOV, Math.min(MAX_FOV, value))

type OrientationEventConstructor = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<"granted" | "denied">
}

export function PanoramaViewer({
  scenes,
  initialSceneId,
}: {
  scenes: PanoramaScene[]
  initialSceneId?: string
}) {
  const [sceneId, setSceneId] = useState(() => {
    if (initialSceneId && scenes.some((scene) => scene.id === initialSceneId)) return initialSceneId
    return scenes[0]?.id ?? ""
  })
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [retry, setRetry] = useState(0)
  const [gyro, setGyro] = useState(false)
  const [gyroAvailable, setGyroAvailable] = useState(false)

  const stageRef = useRef<HTMLDivElement>(null)
  const mountRef = useRef<HTMLDivElement>(null)
  const hotspotRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const hotspotsRef = useRef<PanoramaHotspot[]>([])
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const materialRef = useRef<THREE.MeshBasicMaterial | null>(null)
  const viewRef = useRef({ lon: 0, lat: 0, fov: DEFAULT_FOV, targetFov: DEFAULT_FOV })
  const gyroRef = useRef({ active: false, lon: 0, lat: 0 })
  const orientationHandlerRef = useRef<((event: DeviceOrientationEvent) => void) | null>(null)
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map())
  const pinchRef = useRef<number | null>(null)
  const dragRef = useRef<{ id: number; x: number; y: number } | null>(null)
  const loadIdRef = useRef(0)
  const { isFullscreen, toggleFullscreen } = useFullscreen(stageRef)

  const activeScene = scenes.find((scene) => scene.id === sceneId) ?? scenes[0]

  useEffect(() => {
    const coarse = window.matchMedia("(pointer: coarse)").matches
    setGyroAvailable(coarse && "DeviceOrientationEvent" in window)
    return () => {
      if (orientationHandlerRef.current) {
        window.removeEventListener("deviceorientation", orientationHandlerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" })
    } catch {
      setFailed(true)
      setLoading(false)
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(mount.clientWidth || 1, mount.clientHeight || 1)
    renderer.setClearColor(0x0b1512)
    renderer.domElement.style.display = "block"
    renderer.domElement.style.width = "100%"
    renderer.domElement.style.height = "100%"
    mount.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(DEFAULT_FOV, (mount.clientWidth || 1) / Math.max(1, mount.clientHeight), 0.1, 200)
    camera.rotation.order = "YXZ"

    const geometry = new THREE.SphereGeometry(60, 64, 40)
    geometry.scale(-1, 1, 1)
    const material = new THREE.MeshBasicMaterial({ color: 0x0b1512 })
    const sphere = new THREE.Mesh(geometry, material)
    scene.add(sphere)

    rendererRef.current = renderer
    cameraRef.current = camera
    materialRef.current = material

    const resize = () => {
      const width = mount.clientWidth
      const height = mount.clientHeight
      if (!width || !height) return
      renderer.setSize(width, height)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
    }
    const observer = new ResizeObserver(resize)
    observer.observe(mount)

    const projected = new THREE.Vector3()
    let frame = 0

    const renderFrame = () => {
      frame = requestAnimationFrame(renderFrame)
      const view = viewRef.current
      view.fov += (view.targetFov - view.fov) * 0.18
      camera.fov = view.fov
      camera.updateProjectionMatrix()

      if (gyroRef.current.active) {
        view.lon += (gyroRef.current.lon - view.lon) * 0.12
        view.lat += (gyroRef.current.lat - view.lat) * 0.12
      }

      camera.rotation.y = view.lon
      camera.rotation.x = view.lat
      camera.updateMatrixWorld()

      const width = mount.clientWidth
      const height = mount.clientHeight
      for (const hotspot of hotspotsRef.current) {
        const element = hotspotRefs.current[hotspot.id]
        if (!element) continue
        const yaw = THREE.MathUtils.degToRad(hotspot.yaw)
        const pitch = THREE.MathUtils.degToRad(hotspot.pitch)
        projected
          .set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch))
          .multiplyScalar(10)
          .add(camera.position)
          .project(camera)
        if (projected.z > 1) {
          element.style.opacity = "0"
          element.style.pointerEvents = "none"
          continue
        }
        const x = (projected.x * 0.5 + 0.5) * width
        const y = (-projected.y * 0.5 + 0.5) * height
        element.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`
        element.style.opacity = "1"
        element.style.pointerEvents = "auto"
      }

      renderer.render(scene, camera)
    }
    renderFrame()

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      geometry.dispose()
      material.map?.dispose()
      material.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement)
      rendererRef.current = null
      cameraRef.current = null
      materialRef.current = null
    }
  }, [])

  useEffect(() => {
    const material = materialRef.current
    if (!material || !activeScene) return
    const requestId = ++loadIdRef.current
    setLoading(true)
    setFailed(false)
    hotspotsRef.current = activeScene.hotspots
    const loader = new THREE.TextureLoader()
    loader.setCrossOrigin("anonymous")
    loader.load(
      activeScene.image,
      (texture) => {
        if (loadIdRef.current !== requestId) {
          texture.dispose()
          return
        }
        texture.colorSpace = THREE.SRGBColorSpace
        texture.wrapS = THREE.ClampToEdgeWrapping
        texture.minFilter = THREE.LinearFilter
        const previous = material.map
        material.map = texture
        material.color.set(0xffffff)
        material.needsUpdate = true
        previous?.dispose()
        setLoading(false)
      },
      undefined,
      () => {
        if (loadIdRef.current !== requestId) return
        setFailed(true)
        setLoading(false)
      }
    )
  }, [activeScene, retry])

  const zoomBy = useCallback((delta: number) => {
    const view = viewRef.current
    view.targetFov = clampFov(view.targetFov + delta)
  }, [])

  const resetView = useCallback(() => {
    const view = viewRef.current
    view.lon = 0
    view.lat = 0
    view.targetFov = DEFAULT_FOV
  }, [])

  const goToScene = useCallback(
    (id: string) => {
      if (id === sceneId || !scenes.some((scene) => scene.id === id)) return
      resetView()
      hotspotsRef.current = []
      setSceneId(id)
    },
    [resetView, sceneId, scenes]
  )

  const stopGyro = useCallback(() => {
    gyroRef.current.active = false
    if (orientationHandlerRef.current) {
      window.removeEventListener("deviceorientation", orientationHandlerRef.current)
      orientationHandlerRef.current = null
    }
    setGyro(false)
  }, [])

  const toggleGyro = useCallback(async () => {
    if (gyro) {
      stopGyro()
      return
    }
    const Ctor = window.DeviceOrientationEvent as OrientationEventConstructor | undefined
    if (!Ctor) return
    if (typeof Ctor.requestPermission === "function") {
      try {
        const permission = await Ctor.requestPermission()
        if (permission !== "granted") return
      } catch {
        return
      }
    }
    const view = viewRef.current
    const handler = (event: DeviceOrientationEvent) => {
      if (event.alpha == null || event.beta == null) return
      gyroRef.current = {
        active: true,
        lon: view.lon + THREE.MathUtils.degToRad(-event.alpha),
        lat: THREE.MathUtils.degToRad(Math.max(-70, Math.min(70, event.beta - 90))),
      }
    }
    orientationHandlerRef.current = handler
    window.addEventListener("deviceorientation", handler)
    gyroRef.current.active = true
    setGyro(true)
  }, [gyro, stopGyro])

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      const view = viewRef.current
      view.targetFov = clampFov(view.targetFov + Math.sign(event.deltaY) * 4)
    }
    mount.addEventListener("wheel", onWheel, { passive: false })
    return () => mount.removeEventListener("wheel", onWheel)
  }, [])

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    if (pointersRef.current.size === 2) {
      const [first, second] = Array.from(pointersRef.current.values())
      pinchRef.current = Math.hypot(first.x - second.x, first.y - second.y)
      dragRef.current = null
    } else {
      dragRef.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
    }
    if (gyroRef.current.active) stopGyro()
  }

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(event.pointerId)) return
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    const view = viewRef.current

    if (pointersRef.current.size >= 2) {
      const [first, second] = Array.from(pointersRef.current.values())
      const distance = Math.hypot(first.x - second.x, first.y - second.y)
      if (pinchRef.current && pinchRef.current > 0 && distance > 0) {
        view.targetFov = clampFov(view.targetFov / (distance / pinchRef.current))
      }
      pinchRef.current = distance
      return
    }

    const drag = dragRef.current
    if (!drag || drag.id !== event.pointerId) return
    const dx = event.clientX - drag.x
    const dy = event.clientY - drag.y
    drag.x = event.clientX
    drag.y = event.clientY
    const factor = view.fov * 0.00034
    view.lon += dx * factor
    view.lat = Math.max(-1.2, Math.min(1.2, view.lat + dy * factor))
  }

  const handlePointerEnd = (event: PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(event.pointerId)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    if (pointersRef.current.size < 2) pinchRef.current = null
    if (dragRef.current?.id === event.pointerId) dragRef.current = null
  }

  if (scenes.length === 0 || !activeScene) return null

  return (
    <div>
      <div
        aria-label={`360 degree virtual tour — ${activeScene.label}. Drag to look around.`}
        className="ee-stage relative h-[280px] overflow-hidden rounded-2xl border border-line bg-[#0b1512] sm:h-[380px] lg:h-[420px] xl:h-[460px]"
        data-fullscreen={isFullscreen ? "true" : undefined}
        ref={stageRef}
        role="application"
      >
        <div
          className="absolute inset-0 cursor-grab touch-none active:cursor-grabbing"
          onPointerCancel={handlePointerEnd}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          ref={mountRef}
        />

        <div className="pointer-events-none absolute inset-0 z-10">
          {activeScene.hotspots.map((hotspot) => (
            <button
              aria-label={`Walk through to ${hotspot.label}`}
              className="ee-hotspot"
              key={hotspot.id}
              onClick={() => goToScene(hotspot.target)}
              ref={(element) => {
                hotspotRefs.current[hotspot.id] = element
              }}
              style={{ opacity: 0 }}
              type="button"
            >
              <span className="ee-hotspot__ring" aria-hidden="true" />
              <span className="ee-hotspot__label">
                {hotspot.label}
                <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
              </span>
            </button>
          ))}
        </div>

        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-2 p-3 sm:p-4">
          <StagePill>
            <Compass aria-hidden="true" className="h-4 w-4 text-white/85" />
            360° Tour <span className="text-white/50">·</span> {activeScene.label}
          </StagePill>
          <StagePill className="tracking-wide">360°</StagePill>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-3 p-3 sm:p-4">
          <StageHint className="hidden md:inline-flex">
            <Hand aria-hidden="true" className="h-4 w-4" />
            Drag to look around · Scroll to zoom
          </StageHint>
          <StageHint className="md:hidden">
            <Hand aria-hidden="true" className="h-4 w-4" />
            Drag to look around · Pinch to zoom
          </StageHint>
          <div className="pointer-events-auto flex items-center gap-1.5">
            {gyroAvailable && (
              <StageButton
                label={gyro ? "Turn off device motion" : "Look around with device motion"}
                onClick={() => void toggleGyro()}
                pressed={gyro}
              >
                <Smartphone className="h-4 w-4" />
              </StageButton>
            )}
            <StageButton label="Reset view" onClick={resetView}>
              <RotateCcw className="h-4 w-4" />
            </StageButton>
            <StageButton label="Zoom out" onClick={() => zoomBy(6)}>
              <Minus className="h-4 w-4" />
            </StageButton>
            <StageButton label="Zoom in" onClick={() => zoomBy(-6)}>
              <Plus className="h-4 w-4" />
            </StageButton>
            <StageButton
              label={isFullscreen ? "Exit full screen" : "View full screen"}
              onClick={() => void toggleFullscreen()}
            >
              {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
            </StageButton>
          </div>
        </div>

        {loading && !failed && (
          <div className="absolute inset-0 z-30 grid place-items-center bg-[#0b1512]/55 backdrop-blur-[2px]">
            <span className="inline-flex items-center gap-2 rounded-full bg-black/60 px-4 py-2 text-[12.5px] font-semibold text-white">
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
              Loading 360° tour…
            </span>
          </div>
        )}

        {failed && (
          <div className="absolute inset-0 z-30 grid place-items-center bg-[#0b1512]/85 p-6 text-center">
            <div>
              <p className="text-[14px] font-bold text-white">This panorama could not be loaded</p>
              <p className="mt-1 text-[12.5px] leading-5 text-white/65">
                Check your connection and try again, or switch to another tour room.
              </p>
              <button
                className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-xl bg-gold px-3.5 text-[12.5px] font-bold text-deep"
                onClick={() => setRetry((value) => value + 1)}
                type="button"
              >
                <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" /> Retry panorama
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-[12px] font-semibold text-muted">Tour rooms</span>
        {scenes.map((scene) => {
          const active = scene.id === activeScene.id
          return (
            <button
              aria-pressed={active}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-[12.5px] font-semibold transition",
                active ? "bg-primary text-cream shadow-pill" : "border border-line bg-card text-foreground hover:border-primary/50"
              )}
              key={scene.id}
              onClick={() => goToScene(scene.id)}
              type="button"
            >
              {scene.label}
            </button>
          )
        })}
        <span className="ml-auto hidden text-[11.5px] text-muted sm:inline">
          {activeScene.hotspots.length > 0 ? "Tap a hotspot to walk into the next room" : "Drag to explore the room"}
        </span>
      </div>
    </div>
  )
}
