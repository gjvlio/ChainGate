"use client"

import { useState, useEffect } from "react"
import { useAuthContext } from "../hooks/useAuthContext"
import { LoginPage } from "./LoginPage"
import { Dashboard } from "./Dashboard"

export type Route = "login" | "admin"

export function Router() {
  const { user, loading } = useAuthContext()
  const [currentRoute, setCurrentRoute] = useState<Route>("login")

  useEffect(() => {
    if (loading) return

    if (!user) {
      setCurrentRoute("login")
    } else {
      setCurrentRoute("admin")
    }
  }, [user, loading])

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
        <p>Loading...</p>
      </div>
    )
  }

  switch (currentRoute) {
    case "login":
      return <LoginPage onLoginSuccess={() => {}} />
    case "admin":
      return <Dashboard />
    default:
      return <div>Page not found</div>
  }
}
