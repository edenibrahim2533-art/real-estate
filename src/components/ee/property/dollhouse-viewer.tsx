"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import * as THREE from "three"
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js"
import { Box, Hand, Maximize2, Minimize, Minus, Plus, RotateCcw } from "lucide-react"
import type { ModelRoom, PropertyModel, RoomKind } from "@/lib/property-details"
import { cn } from "@/lib/utils"
import { StageButton, StageHint, StagePill, useFullscreen } from "./media-utils"

const FLOOR_COLORS: Record<RoomKind, number> = {
  living: 0xd0ae82,
  kitchen: 0xdcd5c7,
  bedroom: 0xc9a67c,
  bath: 0xe6e3dd,
  hall: 0xc4a379,
  balcony: 0xb5a78f,
}

const DEFAULT_CAMERA = new THREE.Vector3(8.4, 9.6, 10.6)
const DEFAULT_TARGET = new THREE.Vector3(0, 0.25, 0)
const FOCUS_DIRECTION = new THREE.Vector3(0.5, 0.74, 0.8).normalize()

function makeLabelSprite(text: string) {
  const canvas = document.createElement("canvas")
  const context = canvas.getContext("2d")
  if (!context) return null
  const font = '600 52px "Plus Jakarta Sans", Inter, system-ui, sans-serif'
  context.font = font
  const textWidth = Math.ceil(context.measureText(text).width)
  canvas.width = textWidth + 88
  canvas.height = 112
  const c = canvas.getContext("2d")
  if (!c) return null
  const radius = 34
  c.beginPath()
  c.moveTo(radius, 0)
  c.arcTo(canvas.width, 0, canvas.width, canvas.height, radius)
  c.arcTo(canvas.width, canvas.height, 0, canvas.height, radius)
  c.arcTo(0, canvas.height, 0, 0, radius)
  c.arcTo(0, 0, canvas.width, 0, radius)
  c.closePath()
  c.fillStyle = "rgba(10, 43, 32, 0.9)"
  c.fill()
  c.lineWidth = 5
  c.strokeStyle = "rgba(214, 164, 65, 0.85)"
  c.stroke()
  c.font = font
  c.fillStyle = "#ffffff"
  c.textAlign = "center"
  c.textBaseline = "middle"
  c.fillText(text, canvas.width / 2, canvas.height / 2 + 3)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false, depthWrite: false })
  const sprite = new THREE.Sprite(material)
  sprite.renderOrder = 30
  const scale = Math.min(2.1, Math.max(1.15, canvas.width / 150))
  sprite.scale.set(scale, scale * (canvas.height / canvas.width), 1)
  return sprite
}

export function DollhouseViewer({ model }: { model: PropertyModel }) {
  const [selected, setSelected] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  const stageRef = useRef<HTMLDivElement>(null)
  const mountRef = useRef<HTMLDivElement>(null)
  const apiRef = useRef<{
    focus: (roomId: string | null) => void
    zoom: (direction: 1 | -1) => void
    reset: () => void
  } | null>(null)
  const { isFullscreen, toggleFullscreen } = useFullscreen(stageRef)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" })
    } catch {
      setFailed(true)
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(mount.clientWidth || 1, mount.clientHeight || 1)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFShadowMap
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.05
    renderer.domElement.style.display = "block"
    renderer.domElement.style.width = "100%"
    renderer.domElement.style.height = "100%"
    renderer.domElement.style.touchAction = "none"
    mount.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(36, (mount.clientWidth || 1) / Math.max(1, mount.clientHeight), 0.1, 220)
    camera.position.copy(DEFAULT_CAMERA)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.target.copy(DEFAULT_TARGET)
    controls.minDistance = 4
    controls.maxDistance = 28
    controls.minPolarAngle = 0.18
    controls.maxPolarAngle = Math.PI / 2.12
    controls.rotateSpeed = 0.75
    controls.zoomSpeed = 0.9
    controls.update()

    let tween: {
      start: number
      duration: number
      fromPosition: THREE.Vector3
      toPosition: THREE.Vector3
      fromTarget: THREE.Vector3
      toTarget: THREE.Vector3
    } | null = null

    const cancelTween = () => {
      tween = null
    }
    controls.addEventListener("start", cancelTween)

    // ---------------------------------------------------------------- lights
    scene.add(new THREE.HemisphereLight(0xfff8ec, 0x8b9c8f, 1.1))
    const sun = new THREE.DirectionalLight(0xfff0da, 2.3)
    sun.position.set(9, 17, 8)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    sun.shadow.camera.near = 1
    sun.shadow.camera.far = 60
    sun.shadow.camera.left = -14
    sun.shadow.camera.right = 14
    sun.shadow.camera.top = 14
    sun.shadow.camera.bottom = -14
    sun.shadow.bias = -0.0004
    sun.shadow.normalBias = 0.025
    scene.add(sun)
    const fillLight = new THREE.DirectionalLight(0xdde8ff, 0.55)
    fillLight.position.set(-11, 9, -9)
    scene.add(fillLight)

    // -------------------------------------------------------------- materials
    const material = {
      slab: new THREE.MeshStandardMaterial({ color: 0xe7e0d3, roughness: 0.95 }),
      wall: new THREE.MeshStandardMaterial({ color: 0xf8f4ec, roughness: 0.94 }),
      wallOuter: new THREE.MeshStandardMaterial({ color: 0xeee6d8, roughness: 0.92 }),
      glass: new THREE.MeshStandardMaterial({
        color: 0xbfe2ea,
        roughness: 0.08,
        metalness: 0.1,
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
      }),
      oak: new THREE.MeshStandardMaterial({ color: 0xc9a476, roughness: 0.75 }),
      walnut: new THREE.MeshStandardMaterial({ color: 0x6f4a30, roughness: 0.62 }),
      beige: new THREE.MeshStandardMaterial({ color: 0xe4d7c4, roughness: 0.92 }),
      cream: new THREE.MeshStandardMaterial({ color: 0xf4f0e7, roughness: 0.92 }),
      navy: new THREE.MeshStandardMaterial({ color: 0x2c4a63, roughness: 0.86 }),
      white: new THREE.MeshStandardMaterial({ color: 0xf7f7f4, roughness: 0.5 }),
      quartz: new THREE.MeshStandardMaterial({ color: 0xeeefea, roughness: 0.32 }),
      steel: new THREE.MeshStandardMaterial({ color: 0xb8bdc0, roughness: 0.32, metalness: 0.65 }),
      black: new THREE.MeshStandardMaterial({ color: 0x181b1a, roughness: 0.45 }),
      gold: new THREE.MeshStandardMaterial({ color: 0xd6a441, roughness: 0.28, metalness: 0.72 }),
      plant: new THREE.MeshStandardMaterial({ color: 0x3f7a4d, roughness: 0.85 }),
      pot: new THREE.MeshStandardMaterial({ color: 0xe8e1d5, roughness: 0.9 }),
      rug: new THREE.MeshStandardMaterial({ color: 0xbdb5a5, roughness: 1 }),
      stone: new THREE.MeshStandardMaterial({ color: 0x8d928e, roughness: 0.9 }),
    }

    const addBox = (
      parent: THREE.Object3D,
      size: [number, number, number],
      position: [number, number, number],
      boxMaterial: THREE.Material,
      options?: { rotation?: [number, number, number]; cast?: boolean; receive?: boolean }
    ) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(size[0], size[1], size[2]), boxMaterial)
      mesh.position.set(position[0], position[1], position[2])
      if (options?.rotation) mesh.rotation.set(options.rotation[0], options.rotation[1], options.rotation[2])
      mesh.castShadow = options?.cast ?? true
      mesh.receiveShadow = options?.receive ?? true
      parent.add(mesh)
      return mesh
    }

    const addCylinder = (
      parent: THREE.Object3D,
      radiusTop: number,
      radiusBottom: number,
      height: number,
      position: [number, number, number],
      cylinderMaterial: THREE.Material,
      segments = 32
    ) => {
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments), cylinderMaterial)
      mesh.position.set(position[0], position[1], position[2])
      mesh.castShadow = true
      mesh.receiveShadow = true
      parent.add(mesh)
      return mesh
    }

    const cx = model.width / 2
    const cz = model.depth / 2
    const world = new THREE.Group()
    world.position.set(-cx, 0, -cz)
    scene.add(world)

    // ground shadow catcher
    const shadowPlane = new THREE.Mesh(new THREE.CircleGeometry(22, 64), new THREE.ShadowMaterial({ opacity: 0.16 }))
    shadowPlane.rotation.x = -Math.PI / 2
    shadowPlane.position.y = -0.26
    shadowPlane.receiveShadow = true
    scene.add(shadowPlane)

    // building plinth
    addBox(world, [model.width + 1.1, 0.26, model.depth + 1.1], [cx, -0.14, cz], material.stone)
    addBox(world, [model.width + 0.3, 0.08, model.depth + 0.3], [cx, 0.01, cz], material.slab)

    const floorMeshes: THREE.Mesh[] = []
    const wallThickness = 0.08
    const innerHeight = 0.72
    const outerHeight = 0.96

    const isOnEdge = (value: number, edge: number) => Math.abs(value - edge) < 0.02

    const buildOuterWall = (
      room: ModelRoom,
      side: "north" | "south" | "west" | "east"
    ) => {
      const alongX = side === "north" || side === "south"
      const length = alongX ? room.w : room.d - wallThickness * 2
      const centerX = alongX
        ? room.x + room.w / 2
        : side === "west"
          ? room.x + wallThickness / 2
          : room.x + room.w - wallThickness / 2
      const centerZ = alongX
        ? side === "north"
          ? room.z + wallThickness / 2
          : room.z + room.d - wallThickness / 2
        : room.z + room.d / 2
      const hasWindow = room.kind !== "hall"
      const size = (w: number, h: number, t: number): [number, number, number] =>
        alongX ? [w, h, t] : [t, h, w]
      const place = (offsetAlong: number, y: number): [number, number, number] =>
        alongX ? [centerX + offsetAlong, y, centerZ] : [centerX, y, centerZ + offsetAlong]

      if (!hasWindow) {
        addBox(world, size(length, outerHeight, wallThickness), place(0, outerHeight / 2), material.wallOuter)
        return
      }

      const sill = 0.3
      const header = 0.16
      const pane = outerHeight - sill - header
      const pier = Math.min(0.4, length * 0.18)
      const glassLength = Math.max(0.4, length - pier * 2)

      addBox(world, size(length, sill, wallThickness), place(0, sill / 2), material.wallOuter)
      addBox(world, size(length, header, wallThickness), place(0, outerHeight - header / 2), material.wallOuter)
      addBox(world, size(pier, pane, wallThickness), place(-length / 2 + pier / 2, sill + pane / 2), material.wallOuter)
      addBox(world, size(pier, pane, wallThickness), place(length / 2 - pier / 2, sill + pane / 2), material.wallOuter)
      addBox(world, size(glassLength, pane - 0.06, 0.03), place(0, sill + pane / 2), material.glass, {
        cast: false,
        receive: false,
      })
    }

    const buildRailing = (room: ModelRoom, side: "north" | "south" | "west" | "east") => {
      const alongX = side === "north" || side === "south"
      const length = alongX ? room.w : room.d
      const centerX = alongX ? room.x + room.w / 2 : side === "west" ? room.x + 0.06 : room.x + room.w - 0.06
      const centerZ = alongX ? (side === "north" ? room.z + 0.06 : room.z + room.d - 0.06) : room.z + room.d / 2
      const size = (w: number, h: number, t: number): [number, number, number] => (alongX ? [w, h, t] : [t, h, w])
      addBox(world, size(length, 0.05, 0.05), [centerX, 0.62, centerZ], material.black)
      addBox(world, size(length, 0.44, 0.025), [centerX, 0.36, centerZ], material.glass, { cast: false, receive: false })
      const posts = Math.max(2, Math.round(length / 0.9))
      for (let index = 0; index <= posts; index += 1) {
        const offset = -length / 2 + (length * index) / posts
        const position: [number, number, number] = alongX
          ? [centerX + offset, 0.33, centerZ]
          : [centerX, 0.33, centerZ + offset]
        addBox(world, size(0.05, 0.66, 0.05), position, material.black)
      }
    }

    const furnish = (room: ModelRoom) => {
      const group = new THREE.Group()
      group.position.set(room.x + room.w / 2, 0.06, room.z + room.d / 2)
      world.add(group)
      const w = room.w
      const d = room.d
      const back = -d / 2
      const left = -w / 2
      const right = w / 2

      if (room.kind === "living") {
        addBox(group, [4.9, 0.02, 3.1], [-0.5, 0.012, 0.35], material.rug, { cast: false })
        addBox(group, [3.1, 0.42, 1.0], [-0.5, 0.25, back + 1.7], material.beige)
        addBox(group, [3.1, 0.5, 0.26], [-0.5, 0.66, back + 1.27], material.beige)
        addBox(group, [0.26, 0.56, 1.0], [-2.18, 0.32, back + 1.7], material.beige)
        addBox(group, [0.26, 0.56, 1.0], [1.18, 0.32, back + 1.7], material.beige)
        addBox(group, [0.96, 0.42, 1.9], [0.84, 0.25, back + 2.66], material.beige)
        const cushions: Array<[number, THREE.Material]> = [
          [-1.5, material.navy],
          [-0.68, material.cream],
          [0.1, material.navy],
          [0.64, material.cream],
        ]
        cushions.forEach(([x, cushionMaterial]) =>
          addBox(group, [0.44, 0.36, 0.13], [x, 0.66, back + 1.44], cushionMaterial, { rotation: [-0.24, 0, 0] })
        )
        addBox(group, [0.9, 0.06, 0.5], [0.84, 0.49, back + 3.4], material.navy)
        addCylinder(group, 0.58, 0.58, 0.06, [-0.5, 0.44, back + 2.75], material.quartz, 40)
        addCylinder(group, 0.3, 0.34, 0.4, [-0.5, 0.21, back + 2.75], material.gold, 32)
        addCylinder(group, 0.07, 0.1, 0.24, [-0.5, 0.59, back + 2.75], material.pot, 20)
        const bouquet = new THREE.Mesh(new THREE.IcosahedronGeometry(0.17, 1), material.cream)
        bouquet.position.set(-0.5, 0.78, back + 2.75)
        bouquet.castShadow = true
        group.add(bouquet)
        // media wall on the east side
        addBox(group, [0.1, 1.35, 3.0], [right - 0.11, 0.68, back + 1.95], material.walnut)
        addBox(group, [0.06, 0.78, 1.5], [right - 0.2, 0.84, back + 1.95], material.black)
        addBox(group, [0.42, 0.3, 2.7], [right - 0.32, 0.17, back + 1.95], material.walnut)
        addBox(group, [0.03, 0.03, 2.5], [right - 0.53, 0.3, back + 1.95], material.gold, { cast: false })
        // pendant over the coffee table
        const ringOne = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.035, 14, 48), material.gold)
        ringOne.rotation.x = Math.PI / 2
        ringOne.position.set(-0.5, 1.46, back + 2.75)
        group.add(ringOne)
        const ringTwo = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.03, 14, 40), material.gold)
        ringTwo.rotation.x = Math.PI / 2
        ringTwo.position.set(-0.5, 1.32, back + 2.75)
        group.add(ringTwo)
        addCylinder(group, 0.012, 0.012, 0.5, [-0.5, 1.72, back + 2.75], material.gold, 12)
        // corner plant
        addCylinder(group, 0.19, 0.23, 0.36, [left + 0.55, 0.18, back + 0.62], material.pot, 24)
        const leaves = new THREE.Mesh(new THREE.IcosahedronGeometry(0.36, 1), material.plant)
        leaves.position.set(left + 0.55, 0.68, back + 0.62)
        leaves.castShadow = true
        group.add(leaves)
        const leavesTop = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 1), material.plant)
        leavesTop.position.set(left + 0.63, 0.98, back + 0.58)
        leavesTop.castShadow = true
        group.add(leavesTop)
      }

      if (room.kind === "kitchen") {
        addBox(group, [w - 0.75, 0.8, 0.58], [0, 0.4, back + 0.34], material.walnut)
        addBox(group, [w - 0.65, 0.05, 0.65], [0, 0.83, back + 0.35], material.quartz)
        addBox(group, [w - 0.95, 0.42, 0.34], [-0.1, 1.22, back + 0.22], material.walnut)
        addBox(group, [0.68, 1.7, 0.6], [right - 0.5, 0.85, back + 0.35], material.steel)
        addBox(group, [0.5, 0.75, 0.02], [right - 0.5, 0.95, back + 0.66], material.black, { cast: false })
        addBox(group, [2.0, 0.82, 0.86], [-0.15, 0.41, 0.45], material.quartz)
        addBox(group, [2.16, 0.06, 0.98], [-0.15, 0.85, 0.45], material.white)
        addBox(group, [0.5, 0.02, 0.36], [-0.45, 0.885, 0.45], material.steel, { cast: false })
        addCylinder(group, 0.02, 0.02, 0.3, [-0.45, 1.0, 0.3], material.gold, 12)
        ;[-0.75, 0.45].forEach((x) => {
          addCylinder(group, 0.17, 0.17, 0.06, [x, 0.62, 1.12], material.oak, 24)
          addCylinder(group, 0.035, 0.035, 0.58, [x, 0.31, 1.12], material.black, 16)
        })
        addCylinder(group, 0.11, 0.14, 0.26, [left + 0.45, 0.13, back + 0.5], material.pot, 20)
        const herb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.17, 1), material.plant)
        herb.position.set(left + 0.45, 0.38, back + 0.5)
        group.add(herb)
      }

      if (room.kind === "bedroom") {
        addBox(group, [2.6, 0.015, 1.55], [0, 0.01, 0.62], material.rug, { cast: false })
        addBox(group, [1.86, 0.86, 0.12], [0, 0.43, back + 0.14], material.cream)
        addBox(group, [1.72, 0.34, 2.0], [0, 0.17, back + 1.16], material.walnut)
        addBox(group, [1.63, 0.24, 1.94], [0, 0.46, back + 1.16], material.white)
        addBox(group, [0.62, 0.14, 0.4], [-0.4, 0.63, back + 0.5], material.cream)
        addBox(group, [0.62, 0.14, 0.4], [0.4, 0.63, back + 0.5], material.cream)
        addBox(group, [1.65, 0.07, 0.85], [0, 0.6, back + 1.7], room.id === "bed1" ? material.navy : material.beige)
        ;[-1.16, 1.16].forEach((x) => {
          addBox(group, [0.44, 0.4, 0.4], [x, 0.2, back + 0.3], material.walnut)
          const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), material.gold)
          lamp.position.set(x, 0.56, back + 0.3)
          lamp.castShadow = true
          group.add(lamp)
        })
        addBox(group, [0.52, 1.36, Math.min(1.55, d - 1.3)], [right - 0.3, 0.68, 0.35], material.walnut)
      }

      if (room.kind === "bath") {
        addBox(group, [1.3, 0.52, 0.72], [left + 0.78, 0.28, 0.02], material.white)
        addBox(group, [1.16, 0.03, 0.58], [left + 0.78, 0.54, 0.02], material.glass, { cast: false })
        addCylinder(group, 0.02, 0.02, 0.28, [left + 0.32, 0.66, back + 0.2], material.gold, 12)
        addBox(group, [0.98, 0.66, 0.48], [right - 0.82, 0.33, back + 0.32], material.walnut)
        addBox(group, [1.04, 0.05, 0.54], [right - 0.82, 0.685, back + 0.32], material.quartz)
        addCylinder(group, 0.19, 0.15, 0.12, [right - 0.82, 0.77, back + 0.32], material.white, 24)
        addCylinder(group, 0.015, 0.015, 0.2, [right - 0.82, 0.9, back + 0.16], material.gold, 12)
        addBox(group, [0.9, 0.66, 0.05], [right - 0.82, 1.02, back + 0.1], material.gold)
      }

      if (room.kind === "hall") {
        addBox(group, [1.25, 0.72, 0.32], [0.35, 0.36, back + 0.24], material.walnut)
        addBox(group, [1.3, 0.04, 0.36], [0.35, 0.74, back + 0.24], material.white)
        addBox(group, [1.0, 0.7, 0.04], [0.35, 1.05, back + 0.1], material.gold)
        addCylinder(group, 0.12, 0.15, 0.28, [left + 0.5, 0.14, back + 0.45], material.pot, 20)
        const sprig = new THREE.Mesh(new THREE.IcosahedronGeometry(0.18, 1), material.plant)
        sprig.position.set(left + 0.5, 0.42, back + 0.45)
        group.add(sprig)
      }

      if (room.kind === "balcony") {
        const chairX = [left + 0.72, right - 0.72]
        chairX.forEach((x) => {
          addBox(group, [0.56, 0.12, 0.56], [x, 0.32, 0.06], material.oak)
          addBox(group, [0.56, 0.5, 0.1], [x, 0.56, back + 0.42], material.oak)
        })
        addCylinder(group, 0.24, 0.24, 0.05, [0, 0.42, 0.12], material.gold, 28)
        addCylinder(group, 0.04, 0.04, 0.36, [0, 0.24, 0.12], material.black, 16)
        addCylinder(group, 0.14, 0.17, 0.3, [right - 0.35, 0.15, back + 0.4], material.pot, 20)
        const shrub = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 1), material.plant)
        shrub.position.set(right - 0.35, 0.48, back + 0.4)
        shrub.castShadow = true
        group.add(shrub)
      }
    }

    const labelEntries: Array<{ roomId: string; sprite: THREE.Sprite; base: THREE.Vector3 }> = []
    let activeRoomId: string | null = null
    const labelWorld = new THREE.Vector3()

    model.rooms.forEach((room) => {
      // floor
      const floor = addBox(
        world,
        [room.w - 0.06, 0.06, room.d - 0.06],
        [room.x + room.w / 2, 0.03, room.z + room.d / 2],
        new THREE.MeshStandardMaterial({ color: FLOOR_COLORS[room.kind], roughness: 0.86 }),
        { cast: false }
      )
      floor.userData.roomId = room.id
      floorMeshes.push(floor)

      if (room.kind === "balcony") {
        if (isOnEdge(room.x, 0)) buildRailing(room, "west")
        if (isOnEdge(room.x + room.w, model.width)) buildRailing(room, "east")
        if (isOnEdge(room.z, 0)) buildRailing(room, "north")
        if (isOnEdge(room.z + room.d, model.depth)) buildRailing(room, "south")
      } else {
        const sides: Array<"north" | "south" | "west" | "east"> = ["north", "south", "west", "east"]
        sides.forEach((side) => {
          const outer =
            (side === "north" && isOnEdge(room.z, 0)) ||
            (side === "south" && isOnEdge(room.z + room.d, model.depth)) ||
            (side === "west" && isOnEdge(room.x, 0)) ||
            (side === "east" && isOnEdge(room.x + room.w, model.width))
          if (outer) {
            buildOuterWall(room, side)
            return
          }
          const alongX = side === "north" || side === "south"
          if (alongX) {
            addBox(
              world,
              [room.w, innerHeight, wallThickness],
              [room.x + room.w / 2, innerHeight / 2, side === "north" ? room.z + wallThickness / 2 : room.z + room.d - wallThickness / 2],
              material.wall
            )
          } else {
            addBox(
              world,
              [wallThickness, innerHeight, room.d - wallThickness * 2],
              [side === "west" ? room.x + wallThickness / 2 : room.x + room.w - wallThickness / 2, innerHeight / 2, room.z + room.d / 2],
              material.wall
            )
          }
        })
      }

      furnish(room)

      const label = makeLabelSprite(room.name)
      if (label) {
        label.position.set(room.x + room.w / 2, 1.62, room.z + room.d / 2)
        world.add(label)
        labelEntries.push({ roomId: room.id, sprite: label, base: label.scale.clone() })
      }
    })

    // selection highlight
    const highlightFrame = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-0.5, 0, -0.5),
        new THREE.Vector3(0.5, 0, -0.5),
        new THREE.Vector3(0.5, 0, 0.5),
        new THREE.Vector3(-0.5, 0, 0.5),
      ]),
      new THREE.LineBasicMaterial({ color: 0xd6a441 })
    )
    highlightFrame.visible = false
    world.add(highlightFrame)
    const highlightFill = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ color: 0xd6a441, transparent: true, opacity: 0.18, depthWrite: false })
    )
    highlightFill.rotation.x = -Math.PI / 2
    highlightFill.visible = false
    world.add(highlightFill)

    const updateHighlight = (room: ModelRoom | null) => {
      highlightFrame.visible = Boolean(room)
      highlightFill.visible = Boolean(room)
      if (!room) return
      const hx = room.x + room.w / 2
      const hz = room.z + room.d / 2
      highlightFrame.position.set(hx, 0.1, hz)
      highlightFrame.scale.set(room.w - 0.12, 1, room.d - 0.12)
      highlightFill.position.set(hx, 0.095, hz)
      highlightFill.scale.set(room.w - 0.12, room.d - 0.12, 1)
    }

    const startTween = (toPosition: THREE.Vector3, toTarget: THREE.Vector3, duration: number) => {
      tween = {
        start: performance.now(),
        duration,
        fromPosition: camera.position.clone(),
        toPosition,
        fromTarget: controls.target.clone(),
        toTarget,
      }
    }

    const focusRoom = (roomId: string | null) => {
      const room = roomId ? model.rooms.find((item) => item.id === roomId) ?? null : null
      setSelected(room ? room.id : null)
      activeRoomId = room ? room.id : null
      updateHighlight(room)
      if (!room) {
        startTween(DEFAULT_CAMERA.clone(), DEFAULT_TARGET.clone(), 640)
        return
      }
      const target = new THREE.Vector3(room.x + room.w / 2 - cx, 0.22, room.z + room.d / 2 - cz)
      const span = Math.max(room.w, room.d)
      const distance = Math.max(5, Math.min(12.5, span * 1.6 + 2.7))
      startTween(target.clone().add(FOCUS_DIRECTION.clone().multiplyScalar(distance)), target, 680)
    }

    const zoomBy = (direction: 1 | -1) => {
      const target = controls.target.clone()
      const offset = camera.position.clone().sub(target)
      const length = Math.max(
        controls.minDistance,
        Math.min(controls.maxDistance, offset.length() * (direction > 0 ? 0.8 : 1.24))
      )
      offset.setLength(length)
      startTween(target.clone().add(offset), target, 280)
    }

    apiRef.current = { focus: focusRoom, zoom: zoomBy, reset: () => focusRoom(null) }

    // ------------------------------------------------------- picking + resize
    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    let downPoint = { x: 0, y: 0 }
    let dragged = false

    const dom = renderer.domElement
    const onPointerDown = (event: PointerEvent) => {
      downPoint = { x: event.clientX, y: event.clientY }
      dragged = false
    }
    const onPointerMove = (event: PointerEvent) => {
      if (Math.hypot(event.clientX - downPoint.x, event.clientY - downPoint.y) > 6) dragged = true
    }
    const onPointerUp = (event: PointerEvent) => {
      if (dragged) return
      const rect = dom.getBoundingClientRect()
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)
      const hit = raycaster.intersectObjects(floorMeshes, false)[0]
      const roomId = hit?.object.userData.roomId as string | undefined
      if (roomId) focusRoom(roomId)
    }
    dom.addEventListener("pointerdown", onPointerDown)
    dom.addEventListener("pointermove", onPointerMove)
    dom.addEventListener("pointerup", onPointerUp)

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

    let frame = 0
    const renderFrame = () => {
      frame = requestAnimationFrame(renderFrame)
      if (tween) {
        const now = performance.now()
        const progress = Math.min(1, (now - tween.start) / tween.duration)
        const eased = progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2
        camera.position.lerpVectors(tween.fromPosition, tween.toPosition, eased)
        controls.target.lerpVectors(tween.fromTarget, tween.toTarget, eased)
        if (progress >= 1) tween = null
      }
      controls.update()
      // Keep room labels readable at every zoom level and quiet the rooms that are not in focus.
      for (const entry of labelEntries) {
        entry.sprite.getWorldPosition(labelWorld)
        const distance = camera.position.distanceTo(labelWorld)
        const factor = Math.max(0.42, Math.min(1, distance / 14))
        entry.sprite.scale.set(entry.base.x * factor, entry.base.y * factor, 1)
        const labelMaterial = entry.sprite.material as THREE.SpriteMaterial
        labelMaterial.opacity = activeRoomId && activeRoomId !== entry.roomId ? 0.28 : 1
      }
      renderer.render(scene, camera)
    }
    renderFrame()

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      controls.removeEventListener("start", cancelTween)
      controls.dispose()
      dom.removeEventListener("pointerdown", onPointerDown)
      dom.removeEventListener("pointermove", onPointerMove)
      dom.removeEventListener("pointerup", onPointerUp)
      scene.traverse((object) => {
        const mesh = object as THREE.Mesh
        if (mesh.geometry) mesh.geometry.dispose()
        const meshMaterial = (mesh as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined
        const list = Array.isArray(meshMaterial) ? meshMaterial : meshMaterial ? [meshMaterial] : []
        list.forEach((entry) => {
          const map = (entry as THREE.MeshBasicMaterial).map
          map?.dispose()
          entry.dispose()
        })
      })
      renderer.dispose()
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement)
      apiRef.current = null
    }
  }, [model])

  const selectRoom = useCallback(
    (roomId: string | null) => {
      apiRef.current?.focus(roomId)
    },
    []
  )

  return (
    <div>
      <div
        aria-label={`Interactive 3D dollhouse of the ${model.floorLabel}. Drag to rotate, scroll to zoom, and select a room to focus it.`}
        className="ee-stage ee-dollhouse relative h-[280px] overflow-hidden rounded-2xl border border-line sm:h-[380px] lg:h-[420px] xl:h-[460px]"
        data-fullscreen={isFullscreen ? "true" : undefined}
        ref={stageRef}
        role="application"
      >
        <div className="absolute inset-0 cursor-grab touch-none active:cursor-grabbing" ref={mountRef} />

        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3 sm:p-4">
          <StagePill>
            <Box aria-hidden="true" className="h-4 w-4 text-white/85" />
            3D View <span className="text-white/50">·</span> {model.floorLabel}
          </StagePill>
          <StagePill className="hidden sm:inline-flex">Dollhouse</StagePill>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-3 sm:p-4">
          <StageHint className="hidden md:inline-flex">
            <Hand aria-hidden="true" className="h-4 w-4" />
            Drag to rotate · Scroll to zoom · Click a room
          </StageHint>
          <StageHint className="md:hidden">
            <Hand aria-hidden="true" className="h-4 w-4" />
            Drag to rotate · Pinch to zoom · Tap a room
          </StageHint>
          <div className="pointer-events-auto flex items-center gap-1.5">
            <StageButton label="Zoom out" onClick={() => apiRef.current?.zoom(-1)}>
              <Minus className="h-4 w-4" />
            </StageButton>
            <StageButton label="Zoom in" onClick={() => apiRef.current?.zoom(1)}>
              <Plus className="h-4 w-4" />
            </StageButton>
            <StageButton label="Reset 3D view" onClick={() => apiRef.current?.reset()}>
              <RotateCcw className="h-4 w-4" />
            </StageButton>
            <StageButton
              label={isFullscreen ? "Exit full screen" : "View full screen"}
              onClick={() => void toggleFullscreen()}
            >
              {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </StageButton>
          </div>
        </div>

        {failed && (
          <div className="absolute inset-0 grid place-items-center bg-surface/95 p-6 text-center">
            <div>
              <p className="text-[14px] font-bold text-foreground">3D view needs WebGL</p>
              <p className="mt-1 max-w-sm text-[12.5px] leading-5 text-muted">
                This browser could not start the 3D renderer. Switch to View Home or the 360° tour to explore the
                apartment.
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          aria-pressed={selected === null}
          className={cn(
            "inline-flex h-9 items-center rounded-xl px-3.5 text-[12.5px] font-semibold transition",
            selected === null
              ? "bg-primary text-cream shadow-pill"
              : "border border-line bg-card text-foreground hover:border-primary/50"
          )}
          onClick={() => selectRoom(null)}
          type="button"
        >
          All rooms
        </button>
        {model.rooms
          .filter((room) => room.kind !== "hall")
          .map((room) => {
            const active = selected === room.id
            return (
              <button
                aria-pressed={active}
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-[12.5px] font-semibold transition",
                  active
                    ? "bg-gold text-deep shadow-pill"
                    : "border border-line bg-card text-foreground hover:border-primary/50"
                )}
                key={room.id}
                onClick={() => selectRoom(active ? null : room.id)}
                type="button"
              >
                {room.name}
                <span className={cn("text-[11px] font-medium", active ? "text-deep/70" : "text-muted")}>{room.size}</span>
              </button>
            )
          })}
        <span className="sr-only" aria-live="polite">
          {selected ? `${model.rooms.find((room) => room.id === selected)?.name} focused in 3D view` : "All rooms visible"}
        </span>
      </div>
    </div>
  )
}
