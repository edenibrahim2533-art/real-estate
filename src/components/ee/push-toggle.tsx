"use client"

import { useEffect, useState } from "react"
import { BellRing, BellOff } from "lucide-react"
import { toast } from "sonner"
import { useApi } from "@/components/live/core"

function urlBase64ToUint8Array(base64: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4)
  const normalized = (base64 + padding).replace(/-/g, "+").replace(/_/g, "/")
  const raw = window.atob(normalized)
  const buffer = new ArrayBuffer(raw.length)
  const output = new Uint8Array(buffer)
  for (let index = 0; index < raw.length; index += 1) {
    output[index] = raw.charCodeAt(index)
  }
  return output
}

type PushState = { publicKey: string; subscribed: boolean; subscriptions: number }

/** Lets the signed-in user enable browser push notifications on this device. */
export function PushToggle() {
  const { data } = useApi<PushState>("/api/push")
  const [supported, setSupported] = useState(false)
  const [permission, setPermission] = useState<NotificationPermission>("default")
  const [busy, setBusy] = useState(false)
  const [disabledHere, setDisabledHere] = useState(false)

  useEffect(() => {
    const ok =
      typeof window !== "undefined" &&
      "serviceWorker" in navigator &&
      "PushManager" in window &&
      "Notification" in window
    setSupported(ok)
    if (ok) setPermission(Notification.permission)
  }, [])

  if (!supported) return null

  const subscribed = Boolean(data?.subscribed) && !disabledHere

  const enable = async () => {
    if (!data?.publicKey) return
    setBusy(true)
    try {
      const result = await Notification.requestPermission()
      setPermission(result)
      if (result !== "granted") {
        toast.error("Notifications are blocked. Allow them in your browser settings to enable push.")
        return
      }
      const registration = await navigator.serviceWorker.ready
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(data.publicKey),
      })
      const json = subscription.toJSON()
      const response = await fetch("/api/push", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subscription: { endpoint: json.endpoint, keys: { p256dh: json.keys?.p256dh, auth: json.keys?.auth } },
        }),
      })
      if (!response.ok) throw new Error("Unable to save this device for push notifications.")
      setDisabledHere(false)
      toast.success("Push notifications enabled on this device.")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to enable push notifications.")
    } finally {
      setBusy(false)
    }
  }

  const disable = async () => {
    setBusy(true)
    try {
      const registration = await navigator.serviceWorker.ready
      const subscription = await registration.pushManager.getSubscription()
      await fetch("/api/push", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ endpoint: subscription?.endpoint ?? "" }),
      })
      await subscription?.unsubscribe()
      setDisabledHere(true)
      toast.success("Push notifications turned off on this device.")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to turn off push notifications.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-card px-4 py-3">
      <div className="flex items-start gap-2.5">
        <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brandsoft text-primary">
          {subscribed ? <BellRing className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
        </span>
        <div>
          <p className="text-[13px] font-bold text-foreground">Push notifications on this device</p>
          <p className="text-[11.5px] leading-4 text-muted">
            {subscribed
              ? `On — ${data?.subscriptions ?? 1} device${(data?.subscriptions ?? 1) === 1 ? "" : "s"} receive alerts even when EthioEstate is closed.`
              : permission === "denied"
                ? "Blocked in this browser. Allow notifications for this site in browser settings, then try again."
                : "Get offers, calls and payment alerts in this browser, even when the tab is closed."}
          </p>
        </div>
      </div>
      <button
        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-line px-3 text-[12px] font-bold text-primary hover:bg-brandsoft disabled:opacity-60"
        disabled={busy || !data?.publicKey}
        onClick={() => void (subscribed ? disable() : enable())}
        type="button"
      >
        {busy ? "Working…" : subscribed ? "Turn off" : "Enable push"}
      </button>
    </div>
  )
}
