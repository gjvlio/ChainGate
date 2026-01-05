import { useEffect, useState } from "react"
import { apiService } from "../../utils/api"
import "../../styles/security-feed.css"

interface FeedData {
  metrics: {
    count: number
    label: string
    color: string
    period: string
  }[]
  logs: {
    ip: string
    flags: string
    date: string
    status: string
  }[]
  avgConfidence: number
}

export function SecurityFeed() {
  const [data, setData] = useState<FeedData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchFeed() {
      try {
        const result = await apiService.getSecurityFeed()
        setData(result)
      } catch (error) {
        console.error("Failed to load security feed", error)
      } finally {
        setLoading(false)
      }
    }
    fetchFeed()
  }, [])

  if (loading) {
    return <div className="security-feed-page"><div className="page-header"><h1>Loading Feed...</h1></div></div>
  }

  const incidents = data?.metrics || []
  const securityLogs = data?.logs || []
  const confidence = data?.avgConfidence || 0

  return (
    <div className="security-feed-page">
      <div className="page-header">
        <h1>Security Audit Feed</h1>
      </div>

      <div className="incidents-row">
        {incidents.map((incident, idx) => (
          <div key={idx} className={`incident-card ${incident.color}`}>
            <div className="incident-count">{incident.count}</div>
            <div className="incident-label">{incident.label}</div>
            <div className="incident-period">{incident.period}</div>
          </div>
        ))}

        <div className="confidence-gauge">
          <div className="gauge-label">Avg AI Confidence</div>
          <svg viewBox="0 0 200 120" className="gauge">
            <path d="M 50 100 A 50 50 0 0 1 150 100" fill="none" stroke="#ddd" strokeWidth="8" />
            <path d="M 50 100 A 50 50 0 0 1 140 105" fill="none" stroke="#00ff88" strokeWidth="8" />
            <text x="100" y="80" textAnchor="middle" fill="white" fontSize="24" fontWeight="bold">
              {confidence}%
            </text>
          </svg>
        </div>
      </div>

      <div className="security-logs">
        <h3>Security Logs</h3>
        <table>
          <thead>
            <tr>
              <th>USER / IP</th>
              <th>FLAGS</th>
              <th>DATE AND TIME</th>
              <th>STATUS</th>
            </tr>
          </thead>
          <tbody>
            {securityLogs.map((log, idx) => (
              <tr key={idx}>
                <td>{log.ip}</td>
                <td>
                  <span className={`flag ${log.flags === 'SUSPICIOUS_ACTIVITY' ? 'suspicious_activity' : log.flags.toLowerCase()}`}>{log.flags}</span>
                </td>
                <td>{log.date}</td>
                <td>{log.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
