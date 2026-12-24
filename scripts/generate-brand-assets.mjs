import { mkdir } from "node:fs/promises"
import sharp from "sharp"

const BRAND = {
  primary: "#1f5c47",
  secondary: "#172b25",
  accent: "#e4b06f",
  background: "#f7f7f3",
  muted: "#697871",
  lightText: "#f3f1e9",
}

const mark = `
  <path d="M512 246 L790 470 L790 804 L234 804 L234 470 Z" fill="${BRAND.background}"/>
  <g fill="${BRAND.primary}">
    <rect x="390" y="468" width="78" height="296" rx="8"/>
    <rect x="390" y="468" width="266" height="74" rx="8"/>
    <rect x="390" y="579" width="214" height="74" rx="8"/>
    <rect x="390" y="690" width="266" height="74" rx="8"/>
  </g>
  <rect x="234" y="836" width="556" height="34" rx="17" fill="${BRAND.accent}"/>
`

function iconSvg({ size = 1024, scale = 1, background = BRAND.primary, shiftY = 0 } = {}) {
  const translateX = size / 2 - 512 * (size / 1024) * scale
  const translateY = size / 2 - 558 * (size / 1024) * scale + shiftY
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    ${background ? `<rect width="${size}" height="${size}" fill="${background}"/>` : ""}
    <g transform="translate(${translateX} ${translateY}) scale(${(size / 1024) * scale})">${mark}</g>
  </svg>`
}

function splashSvg({ dark = false } = {}) {
  const bg = dark ? BRAND.secondary : BRAND.background
  const title = dark ? BRAND.lightText : BRAND.secondary
  const subtitle = dark ? "#a9b9b1" : BRAND.muted
  return `<svg xmlns="http://www.w3.org/2000/svg" width="2732" height="2732" viewBox="0 0 2732 2732">
    <rect width="2732" height="2732" fill="${bg}"/>
    <rect x="1066" y="1010" width="600" height="600" rx="138" fill="${BRAND.primary}"/>
    <g transform="translate(${1366 - 512 * 0.5} ${1310 - 558 * 0.5}) scale(0.5)">${mark}</g>
    <rect x="1266" y="1764" width="200" height="10" rx="5" fill="${BRAND.accent}"/>
    <text x="1366" y="1904" text-anchor="middle" font-family="DejaVu Sans, Arial, sans-serif" font-size="150" font-weight="700" letter-spacing="-3" fill="${title}">EthioEstate</text>
    <text x="1366" y="2010" text-anchor="middle" font-family="DejaVu Sans, Arial, sans-serif" font-size="54" letter-spacing="3" fill="${subtitle}">Find your place in Ethiopia</text>
  </svg>`
}

async function render(svg, filePath) {
  await sharp(Buffer.from(svg), { density: 144 }).png().toFile(filePath)
}

await mkdir("assets", { recursive: true })
await mkdir("public/icons", { recursive: true })

await render(iconSvg({ size: 1024, scale: 0.9 }), "assets/icon-only.png")
await render(iconSvg({ size: 1024, scale: 0.74, background: null }), "assets/icon-foreground.png")
await render(iconSvg({ size: 1024, scale: 0, background: BRAND.primary }), "assets/icon-background.png")
await render(splashSvg(), "assets/splash.png")
await render(splashSvg({ dark: true }), "assets/splash-dark.png")

await render(iconSvg({ size: 192, scale: 0.9 }), "public/icons/icon-192.png")
await render(iconSvg({ size: 512, scale: 0.9 }), "public/icons/icon-512.png")
await render(iconSvg({ size: 512, scale: 0.58 }), "public/icons/icon-maskable-512.png")
await render(iconSvg({ size: 180, scale: 0.9 }), "public/apple-touch-icon.png")

console.log("Generated brand assets in assets/ and public/icons/")
