"use client"
import "../styles/sidebar.css"

interface SidebarProps {
  activeMenu: string
  onMenuChange: (menu: string) => void
}

export function Sidebar({ activeMenu, onMenuChange }: SidebarProps) {
  const menuItems = [
    { id: "overview", icon: "📊", label: "Overview" },
    { id: "security-feed", icon: "🔒", label: "Security Feed" },
    { id: "operations", label: "Operations", isSection: true },
    { id: "user-management", icon: "👥", label: "User Management" },
    { id: "roles-permissions", icon: "🔐", label: "Roles and Permissions" },
    { id: "api-keys", icon: "🔑", label: "API Keys" },
    { id: "my-apps", icon: "🚀", label: "My Apps" },
  ]

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="chaingate-logo">
          <span className="logo-cg">CG</span>
          <div className="logo-text">
            <div className="logo-title">ChainGate</div>
            <div className="logo-subtitle">Decentralized Access Manager</div>
          </div>
        </div>
      </div>

      <nav className="sidebar-menu">
        {menuItems.map((item) => (
          <div key={item.id}>
            {item.isSection ? (
              <div className="menu-section-title">{item.label}</div>
            ) : (
              <button
                className={`menu-item ${activeMenu === item.id ? "active" : ""}`}
                onClick={() => onMenuChange(item.id)}
              >
                <span className="menu-icon">{item.icon}</span>
                <span className="menu-label">{item.label}</span>
              </button>
            )}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="help-section">
          <div className="help-icon">❓</div>
          <div className="help-text">
            <div className="help-title">Need help?</div>
            <div className="help-subtitle">Check our docs</div>
          </div>
        </div>
        <button className="docs-button">DOCUMENTATION</button>
      </div>
    </div>
  )
}
