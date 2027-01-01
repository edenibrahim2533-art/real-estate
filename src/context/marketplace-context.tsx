"use client"

import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { apiGet, apiSend } from "@/lib/api"
import { formatPrice as libFormatPrice } from "@/lib/format"
import type { User } from "@/lib/data-store"

interface MarketplaceContextType {
  user: User | null
  token: string | null
  authReady: boolean
  favorites: string[]
  login: (email: string, password: string, mfaCode?: string) => Promise<{ ok: boolean; error?: string; mfaRequired?: boolean }>
  register: (data: RegisterData) => Promise<{ ok: boolean; error?: string }>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
  toggleFavorite: (propertyId: string) => void
  isFavorite: (propertyId: string) => boolean
  formatPrice: (priceEtb: number, priceUsd?: number, suffix?: string) => string
}

interface RegisterData {
  firstName: string
  lastName: string
  email: string
  phone?: string
  password: string
  role: User["role"]
  accountType?: "individual" | "company"
  companyName?: string
  referralCode?: string
}

const MarketplaceContext = createContext<MarketplaceContextType | null>(null)

export function MarketplaceProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [favorites, setFavorites] = useState<string[]>([])
  const router = useRouter()

  // The session itself lives in an httpOnly cookie, so the browser rehydrates the
  // signed-in user from the server instead of from readable client storage.
  useEffect(() => {
    let cancelled = false
    const storedFavs = localStorage.getItem("favorites")
    if (storedFavs) {
      try {
        const parsed: unknown = JSON.parse(storedFavs)
        if (Array.isArray(parsed)) setFavorites(parsed.filter((id): id is string => typeof id === "string"))
      } catch {
        // Ignore corrupted device favorites and start fresh.
      }
    }

    fetch("/api/auth/me", { cache: "no-store" })
      .then(async (res) => (res.ok ? ((await res.json()) as { user: User | null }).user : null))
      .then((sessionUser) => {
        if (!cancelled && sessionUser) setUser(sessionUser)
      })
      .catch(() => {
        // Offline: continue as a guest until the network returns.
      })
      .finally(() => {
        if (!cancelled) setAuthReady(true)
      })

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    localStorage.setItem("favorites", JSON.stringify(favorites))
  }, [favorites])

  // Signed-in visitors keep favorites on their account; anything saved as a guest is merged in once.
  useEffect(() => {
    if (!user) return
    let cancelled = false
    const sync = async () => {
      try {
        const data = await apiGet<{ favorites: string[] }>("/api/favorites")
        if (cancelled) return
        const serverKeys = new Set(data.favorites)
        setFavorites((current) => {
          const localOnly = current.filter((id) => !serverKeys.has(id))
          localOnly.forEach((propertyId) => {
            void apiSend("/api/favorites", "POST", { propertyId }).catch(() => {})
          })
          return Array.from(new Set([...current, ...data.favorites]))
        })
      } catch {
        // Offline or signed out server-side: fall back to the device list.
      }
    }
    void sync()
    return () => {
      cancelled = true
    }
  }, [user])

  const refreshUser = useCallback(async () => {
    try {
      const data = await apiGet<{ user: User }>("/api/auth/me")
      setUser(data.user)
    } catch {
      setUser(null)
      setToken(null)
    }
  }, [])

  const login = async (email: string, password: string, mfaCode?: string) => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, ...(mfaCode ? { mfaCode } : {}) }),
      })
      const data = await res.json()
      if (data.success) {
        setToken(data.token)
        setUser(data.user)
        return { ok: true }
      }
      return { ok: false, mfaRequired: Boolean(data.mfaRequired), error: data.error || "Login failed" }
    } catch {
      return { ok: false, error: "Network error" }
    }
  }

  const register = async (data: RegisterData) => {
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      const result = await res.json()
      if (result.success) {
        setToken(result.token)
        setUser(result.user)
        return { ok: true }
      }
      return { ok: false, error: result.error || "Registration failed" }
    } catch {
      return { ok: false, error: "Network error" }
    }
  }

  const logout = async () => {
    // Invalidate the server session first, then clear private data and return to the public landing page.
    try {
      await fetch("/api/auth/logout", { method: "POST" })
    } catch {
      // Network error: still clear the local session state.
    }
    try {
      // Remove any cached pages or API responses (service worker caches, browser Cache Storage).
      if (typeof window !== "undefined" && "caches" in window) {
        const keys = await window.caches.keys()
        await Promise.all(keys.map((key) => window.caches.delete(key)))
      }
    } catch {
      // Cache Storage may be unavailable in private mode.
    }
    setToken(null)
    setUser(null)
    setFavorites([])
    router.replace("/")
    router.refresh()
  }

  const toggleFavorite = (propertyId: string) => {
    const exists = favorites.includes(propertyId)
    setFavorites(exists ? favorites.filter((id) => id !== propertyId) : [...favorites, propertyId])
    if (user) {
      const request = exists
        ? apiSend("/api/favorites?propertyId=" + encodeURIComponent(propertyId), "DELETE", undefined, token ?? undefined)
        : apiSend("/api/favorites", "POST", { propertyId }, token ?? undefined)
      void request.catch(() => {
        setFavorites((current) =>
          exists ? [...current, propertyId] : current.filter((id) => id !== propertyId)
        )
        toast.error("Couldn't sync your favorites. Please try again.")
      })
    }
    toast(exists ? "Removed from favorites" : "Saved to favorites", {
      description: exists ? undefined : "Find it any time under Saved properties.",
    })
  }

  const isFavorite = (propertyId: string) => favorites.includes(propertyId)

  const formatPrice = (priceEtb: number, priceUsd?: number, suffix = "") =>
    libFormatPrice(priceEtb, priceUsd, suffix)

  return (
    <MarketplaceContext.Provider
      value={{
        user,
        token,
        authReady,
        favorites,
        login,
        register,
        logout,
        refreshUser,
        toggleFavorite,
        isFavorite,
        formatPrice,
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  )
}

export function useMarketplace() {
  const context = useContext(MarketplaceContext)
  if (!context) {
    throw new Error("useMarketplace must be used within a MarketplaceProvider")
  }
  return context
}
