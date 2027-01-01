// EthioEstate service worker — static assets only.
// Login-first policy: pages and API responses are never stored in Cache Storage,
// so private property data cannot be served from an offline cache after logout.
const STATIC_CACHE = "ethioestate-static-v2"
const NEVER_CACHE = [/^\/api\//, /^\/login/, /^\/register/, /^\/forgot-password/, /^\/reset-password/]

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting())
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== STATIC_CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

async function cacheFirst(request) {
  const cache = await caches.open(STATIC_CACHE)
  const cached = await cache.match(request)
  if (cached) return cached
  const response = await fetch(request)
  if (response.ok) cache.put(request, response.clone())
  return response
}

self.addEventListener("fetch", (event) => {
  const { request } = event
  if (request.method !== "GET") return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  // Never store API responses, documents or auth pages.
  if (request.mode === "navigate" || NEVER_CACHE.some((pattern) => pattern.test(url.pathname))) {
    if (request.mode === "navigate") {
      event.respondWith(
        fetch(request).catch(async () => {
          const offline = await caches.match("/offline")
          return offline || Response.error()
        }),
      )
    }
    return
  }

  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/images/") || url.pathname.startsWith("/icons/")) {
    event.respondWith(cacheFirst(request).catch(() => caches.match(request)))
  }
})

self.addEventListener("push", (event) => {
  let payload = { title: "EthioEstate", body: "You have a new notification.", url: "/customer/notifications", tag: "ethioestate" }
  try {
    if (event.data) payload = { ...payload, ...event.data.json() }
  } catch {
    if (event.data) payload.body = event.data.text()
  }
  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-192.png",
      tag: payload.tag || "ethioestate",
      data: { url: payload.url || "/customer/notifications" },
    }),
  )
})

self.addEventListener("notificationclick", (event) => {
  event.notification.close()
  const target = (event.notification.data && event.notification.data.url) || "/"
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ("focus" in client) {
          client.navigate(target).catch(() => undefined)
          return client.focus()
        }
      }
      return self.clients.openWindow(target)
    }),
  )
})
