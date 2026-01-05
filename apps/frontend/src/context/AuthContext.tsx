"use client"

import type React from "react"
import { createContext, useState, useEffect, useCallback } from "react"
import type { User } from "../types/index"
import { apiService } from "../utils/api"

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (walletAddress: string, token: string, role: string) => void
  logout: () => void
  isAuthenticated: boolean
  isAdmin: boolean
}

export const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = apiService.getToken()
    if (token) {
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

  const login = useCallback((walletAddress: string, token: string, role: string) => {
    apiService.setToken(token)
    setUser({ walletAddress, role: role as "user" | "admin" })
  }, [])

  const logout = useCallback(() => {
    apiService.clearToken()
    setUser(null)
  }, [])

  const value: AuthContextType = {
    user,
    loading,
    login,
    logout,
    isAuthenticated: !!user,
    isAdmin: user?.role === "admin",
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
