"use client"

// Custom hook for authentication state management
import { useEffect, useState } from "react"
import type { User } from "../types/index"
import { apiService } from "../utils/api"

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Check if user has valid token on mount
  useEffect(() => {
    const token = apiService.getToken()
    if (token) {
      // Decode token to get user info (in a real app, validate with backend)
      try {
        const payload = JSON.parse(atob(token.split(".")[1]))
        setUser({
          walletAddress: payload.walletAddress,
          role: payload.role,
        })
      } catch (e) {
        apiService.clearToken()
      }
    }
    setLoading(false)
  }, [])

  const login = async (walletAddress: string, token: string, role: string): Promise<void> => {
    apiService.setToken(token)
    setUser({ walletAddress, role: role as "user" | "admin" })
  }

  const logout = (): void => {
    apiService.clearToken()
    setUser(null)
  }

  const isAdmin = (): boolean => user?.role === "admin"

  return { user, loading, error, login, logout, isAdmin }
}
