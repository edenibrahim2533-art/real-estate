"use client"

import { createContext, useContext, useEffect, useState, ReactNode } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { apiGet, apiSend } from "@/lib/api"
import { formatPrice as libFormatPrice } from "@/lib/format"
import type { User, Property } from "@/lib/data-store"

interface MarketplaceContextType {
  user: User | null
  token: string | null
  authReady: boolean
  favorites: string[]
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>
  register: (data: RegisterData) => Promise<{ ok: boolean; error?: string }>
  logout: () => void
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
}

const MarketplaceContext = createContext<MarketplaceContextType | null>(null)

export function MarketplaceProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [favorites, setFavorites] = useState<string[]>([])
  const router = useRouter()

  useEffect(() => {
    const storedToken = localStorage.getItem("token")
    const storedUser = localStorage.getItem("user")
    const storedFavs = localStorage.getItem("favorites")

    if (storedToken && storedUser) {
      setToken(storedToken)
      setUser(JSON.parse(storedUser))
    }
    if (storedFavs) {
      setFavorites(JSON.parse(storedFavs))
    }
    setAuthReady(true)
  }, [])

  useEffect(() => {
    if (token) {
      localStorage.setItem("token", token)
    } else {
      localStorage.removeItem("token")
    }
  }, [token])

  useEffect(() => {
    if (user) {
      localStorage.setItem("user", JSON.stringify(user))
    } else {
      localStorage.removeItem("user")
    }
  }, [user])

  useEffect(() => {
    localStorage.setItem("favorites", JSON.stringify(favorites))
  }, [favorites])

  // Signed-in visitors keep favorites on their account; anything saved as a guest is merged in once.
  useEffect(() => {
    if (!token) return
    let cancelled = false
    const sync = async () => {
      try {
        const data = await apiGet<{ favorites: string[] }>("/api/favorites", token)
        if (cancelled) return
        const serverKeys = new Set(data.favorites)
        setFavorites((current) => {
          const localOnly = current.filter((id) => !serverKeys.has(id))
          localOnly.forEach((propertyId) => {
            void apiSend("/api/favorites", "POST", { propertyId }, token).catch(() => {})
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
  }, [token])

  const refreshUser = async () => {
    if (!token) return
    try {
      const data = await apiGet<{ user: User }>("/api/auth/login?token=" + token, token)
      setUser(data.user)
    } catch {
      logout()
    }
  }

  const login = async (email: string, password: string) => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()
      if (data.success) {
        setToken(data.token)
        setUser(data.user)
        return { ok: true }
      }
      return { ok: false, error: data.error || "Login failed" }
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

  const logout = () => {
    setToken(null)
    setUser(null)
    router.push("/")
  }

  const toggleFavorite = (propertyId: string) => {
    const exists = favorites.includes(propertyId)
    setFavorites(exists ? favorites.filter((id) => id !== propertyId) : [...favorites, propertyId])
    if (token) {
      const request = exists
        ? apiSend("/api/favorites?propertyId=" + encodeURIComponent(propertyId), "DELETE", undefined, token)
        : apiSend("/api/favorites", "POST", { propertyId }, token)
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
