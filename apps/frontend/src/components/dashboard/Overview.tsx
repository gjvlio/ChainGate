import { useEffect, useState } from "react"
import { apiService } from "../../utils/api"
import "../../styles/overview.css"

interface AnalyticsData {
  stats: {
    label: string
    value: string | number
    change: string
    icon: string
  }[]
  chartData: {
    blocked: number
    success: number
    total: number
  }
}

export function Overview() {
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const result = await apiService.getAnalytics()
        setData(result)
      } catch (error) {
        console.error("Failed to load analytics", error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) {
    return <div className="overview-page"><div className="page-header"><h1>Loading analytics...</h1></div></div>
  }

  const stats = data?.stats || []
  const chart = data?.chartData || { blocked: 0, success: 0, total: 0 }

  // Simple calculation for risk trend visualization based on blocked/success ratio
  // In a real chart we'd map over time series
  const blockedPct = chart.total > 0 ? (chart.blocked / chart.total) * 100 : 0
  const successPct = chart.total > 0 ? (chart.success / chart.total) * 100 : 0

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
          <h3>Security Status (24h)</h3>
          <div className="chart-placeholder" style={{ display: 'flex', gap: '20px', alignItems: 'flex-end', height: '150px', padding: '20px' }}>
            <div style={{ width: '40%', height: `${successPct}%`, minHeight: '10%', background: '#00ff88', borderRadius: '4px 4px 0 0', position: 'relative' }}>
              <span style={{ position: 'absolute', top: '-25px', width: '100%', textAlign: 'center' }}>Safe</span>
            </div>
            <div style={{ width: '40%', height: `${Math.max(blockedPct, 2)}%`, minHeight: '10%', background: '#ff3366', borderRadius: '4px 4px 0 0', position: 'relative' }}>
              <span style={{ position: 'absolute', top: '-25px', width: '100%', textAlign: 'center' }}>Blocked</span>
            </div>
          </div>
          <div style={{ textAlign: 'center', marginTop: '10px', color: '#888' }}>
            {chart.blocked} threats blocked out of {chart.total} attempts
          </div>
        </div>

        <div className="chart-container">
          <h3>Wallet Providers Used</h3>
          <div className="pie-chart">
            <svg viewBox="0 0 200 200" className="pie">
              <circle cx="100" cy="100" r="80" fill="#3366ff" />
            </svg>
            <div className="pie-legend">
              <div>
                <span style={{ backgroundColor: "#3366ff" }}></span> MetaMask (100%)
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
