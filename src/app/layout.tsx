import "./globals.css"
import { Inter, Newsreader, Noto_Sans_Ethiopic } from "next/font/google"
import { I18nProvider } from "@/i18n-context"
import { LANGUAGE_COOKIE, normalizeLanguage } from "@/lib/language"
import { MarketplaceProvider } from "@/context/marketplace-context"
import { MobileNavigation } from "@/components/ui/mobile-navigation"
import { NativeShell } from "@/components/ee/native-shell"
import { PwaRegister } from "@/components/ee/pwa-register"
import { Toaster } from "@/components/ui/sonner"
import { ReactNode } from "react"
import { cookies, headers } from "next/headers"
import type { Metadata, Viewport } from "next"
import en from "@/locales/en.json"
import am from "@/locales/am.json"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" })
const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
})
const ethiopic = Noto_Sans_Ethiopic({
  subsets: ["ethiopic"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-ethiopic",
  display: "swap",
})

export async function generateMetadata(): Promise<Metadata> {
  const language = normalizeLanguage((await cookies()).get(LANGUAGE_COOKIE)?.value)
  const dict = language === "am" ? am : en
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
    title: dict.metaTitle,
    description: dict.metaDescription,
    applicationName: "EthioEstate",
    manifest: "/manifest.webmanifest",
    icons: {
      icon: "/icons/icon-192.png",
      apple: "/apple-touch-icon.png",
    },
    openGraph: {
      title: dict.metaTitle,
      description: dict.metaDescription,
      type: "website",
    },
  }
}

export const viewport: Viewport = {
  themeColor: "#052018",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  // Set by src/middleware.ts; the same nonce is echoed into the CSP response header.
  const nonce = (await headers()).get("x-nonce") ?? undefined
  const language = normalizeLanguage((await cookies()).get(LANGUAGE_COOKIE)?.value)
  return (
    <html
      className={`${inter.variable} ${newsreader.variable} ${ethiopic.variable} bg-background`}
      lang={language}
      suppressHydrationWarning
    >
      <head>
        <script
          nonce={nonce}
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("ee-portal-theme");if(t!=="dark"&&t!=="light"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.dataset.portalTheme=t}catch(e){}})();`,
          }}
        />
      </head>
      <body className="bg-background font-sans text-foreground antialiased">
        <I18nProvider initialLanguage={language}>
          <MarketplaceProvider>
            <div className="pb-16 md:pb-0">{children}</div>
            <MobileNavigation />
            <NativeShell />
            <PwaRegister />
            <Toaster position="top-center" />
          </MarketplaceProvider>
        </I18nProvider>
      </body>
    </html>
  )
}
