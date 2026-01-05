"use client"

import { useState } from "react"
import { Sidebar } from "./Sidebar"
import { Overview } from "./dashboard/Overview"
import { SecurityFeed } from "./dashboard/SecurityFeed"
import { UserManagement } from "./dashboard/UserManagement"
import { RolesPermissions } from "./dashboard/RolesPermissions"
import { ApiKeys } from "./dashboard/ApiKeys"
import { MyApps } from "./dashboard/MyApps"
import "../styles/dashboard-layout.css"

export function Dashboard() {
  const [activeMenu, setActiveMenu] = useState("overview")

  const renderContent = () => {
    switch (activeMenu) {
      case "overview":
        return <Overview />
      case "security-feed":
        return <SecurityFeed />
      case "user-management":
        return <UserManagement />
      case "roles-permissions":
        return <RolesPermissions />
      case "api-keys":
        return <ApiKeys />
      case "my-apps":
        return <MyApps />
      default:
        return <Overview />
    }
  }

  return (
    <div className="dashboard-container">
      <Sidebar activeMenu={activeMenu} onMenuChange={setActiveMenu} />
      <main className="dashboard-content">{renderContent()}</main>
    </div>
  )
}
