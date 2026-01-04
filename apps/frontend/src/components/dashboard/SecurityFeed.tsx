import "../../styles/security-feed.css"

export function SecurityFeed() {
  const incidents = [
    { count: 67, label: "Total Incidents", color: "orange", period: "over the past week" },
    { count: 34, label: "High-Risk Events", color: "red", period: "that require immediate action" },
  ]

  const securityLogs = [
    {
      ip: "0x7C7...-978F",
      flags: "SUSPICIOUS_ACTIVITY",
      date: "21 Nov 2025, 2:31 PM",
      status: "Anomalous Wallet Behavior",
      icon: "🔴",
    },
    { ip: "0x7C7...-978F", flags: "LOW_RISK", date: "21 Nov 2025, 2:31 PM", status: "Normal Behavior", icon: "🟢" },
    { ip: "0x7C7...-978F", flags: "LOW_RISK", date: "21 Nov 2025, 2:31 PM", status: "Normal Behavior", icon: "🟢" },
    { ip: "0x7C7...-978F", flags: "NEW_DEVICE", date: "21 Nov 2025, 2:31 PM", status: "New Device", icon: "🟡" },
  ]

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
              88%
            </text>
          </svg>
        </div>
      </div>

      <div className="security-logs">
        <h3>Security Logs</h3>
        <table>
          <thead>
            <tr>
              <th>IP ADDRESS</th>
              <th>FLAGS</th>
              <th>DATE AND TIME</th>
            </tr>
          </thead>
          <tbody>
            {securityLogs.map((log, idx) => (
              <tr key={idx}>
                <td>{log.ip}</td>
                <td>
                  <span className={`flag ${log.flags.toLowerCase()}`}>{log.flags}</span>
                </td>
                <td>{log.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
