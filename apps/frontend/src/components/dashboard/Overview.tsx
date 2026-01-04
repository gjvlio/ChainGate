import "../../styles/overview.css"

export function Overview() {
  const stats = [
    { label: "Total Users", value: "352", change: "6% this week", icon: "👤" },
    { label: "Active Sessions", value: "89", change: "60 min AVGs", icon: "🔄" },
    { label: "Flagged Login Attempts", value: "7", change: "Last 24 hours", icon: "🚩" },
    { label: "Avg Risk Score", value: "3.5", change: "AI Analysis", icon: "⚠️" },
  ]

  return (
    <div className="overview-page">
      <div className="page-header">
        <h1>Overview</h1>
      </div>

      <div className="stats-grid">
        {stats.map((stat, idx) => (
          <div key={idx} className="stat-card">
            <div className="stat-header">
              <span className="stat-label">{stat.label}</span>
              <span className="stat-icon">{stat.icon}</span>
            </div>
            <div className="stat-value">{stat.value}</div>
            <div className="stat-change">{stat.change}</div>
          </div>
        ))}
      </div>

      <div className="charts-section">
        <div className="chart-container">
          <h3>Risk Severity Trends</h3>
          <div className="chart-placeholder">
            <svg viewBox="0 0 400 200" className="simple-chart">
              <polyline
                points="0,150 50,100 100,120 150,80 200,90 250,60 300,70 350,40 400,50"
                fill="none"
                stroke="#00ff88"
                strokeWidth="2"
              />
              <polyline
                points="0,160 50,140 100,150 150,130 200,140 250,120 300,130 350,110 400,120"
                fill="none"
                stroke="#ff6b00"
                strokeWidth="2"
              />
              <polyline
                points="0,170 50,160 100,165 150,155 200,160 250,150 300,155 350,145 400,150"
                fill="none"
                stroke="#ff0066"
                strokeWidth="2"
              />
            </svg>
          </div>
        </div>

        <div className="chart-container">
          <h3>Wallet Providers Used</h3>
          <div className="pie-chart">
            <svg viewBox="0 0 200 200" className="pie">
              <circle cx="100" cy="100" r="80" fill="#3366ff" />
              <circle cx="100" cy="100" r="80" fill="#ff3366" opacity="0.3" />
              <circle cx="100" cy="100" r="80" fill="#00ff88" opacity="0.2" />
            </svg>
            <div className="pie-legend">
              <div>
                <span style={{ backgroundColor: "#3366ff" }}></span> MetaMask
              </div>
              <div>
                <span style={{ backgroundColor: "#ff3366" }}></span> Rainbow Wallet
              </div>
              <div>
                <span style={{ backgroundColor: "#00ff88" }}></span> Coinbase
              </div>
              <div>
                <span style={{ backgroundColor: "#ffcc00" }}></span> Others
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
