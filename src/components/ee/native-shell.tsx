"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { useTranslation } from "@/i18n-context"

type CapacitorGlobal = { isNativePlatform?: () => boolean }

/** Maps an iOS/Android deep link onto the in-app route it should open. */
function toInAppPath(rawUrl: string): string | null {
  try {
    const url = new URL(rawUrl)
    if (url.protocol === "https:" || url.protocol === "http:") {
      if (url.host !== window.location.host) return null
      return `${url.pathname}${url.search}${url.hash}`
    }
    if (url.protocol === "ethioestate:") {
      const path = `${url.hostname}${url.pathname}`
      const normalized = path.startsWith("/") ? path : `/${path}`
      return `${normalized}${url.search}${url.hash}`
    }
    return null
  } catch {
    return null
  }
}

/**
 * Native-only glue for the Capacitor iOS/Android shells: splash screen hand-off,
 * hardware back button, deep links and connectivity feedback. On the web it is inert
 * and never loads the Capacitor runtime.
 */
export function NativeShell() {
  const router = useRouter()
  const { t } = useTranslation()

  useEffect(() => {
    const capacitor = (window as unknown as { Capacitor?: CapacitorGlobal }).Capacitor
    if (!capacitor?.isNativePlatform?.()) return

    let cancelled = false
    const cleanups: Array<() => void> = []

    async function attach() {
      const [core, app, network, splash] = await Promise.all([
        import("@capacitor/core"),
        import("@capacitor/app"),
        import("@capacitor/network"),
        import("@capacitor/splash-screen"),
      ])
      if (cancelled || !core.Capacitor.isNativePlatform()) return

      splash.SplashScreen.hide().catch(() => {})

      const backListener = await app.App.addListener("backButton", ({ canGoBack }) => {
        if (canGoBack || window.history.length > 1) router.back()
        else app.App.exitApp()
      })
      cleanups.push(() => void backListener.remove())

      const urlListener = await app.App.addListener("appUrlOpen", ({ url }) => {
        const target = toInAppPath(url)
        if (target) router.push(target)
      })
      cleanups.push(() => void urlListener.remove())

      // Cold start from a deep link: open the target route after the shell loads.
      const launch = await app.App.getLaunchUrl().catch(() => null)
      if (launch?.url) {
        const target = toInAppPath(launch.url)
        if (target && target !== window.location.pathname + window.location.search) router.push(target)
      }

      const status = await network.Network.getStatus()
      let offline = !status.connected
      if (offline) toast.error(t("nativeOfflineToast"))

      const networkListener = await network.Network.addListener("networkStatusChange", (next) => {
        if (!next.connected) {
          offline = true
          toast.error(t("nativeOfflineToast"))
        } else if (offline) {
          offline = false
          toast.success(t("nativeOnlineToast"))
        }
      })
      cleanups.push(() => void networkListener.remove())
    }

    attach().catch(() => {})

    return () => {
      cancelled = true
      cleanups.forEach((cleanup) => cleanup())
    }
  }, [router, t])

  return null
}
