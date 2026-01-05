import "../../styles/api-keys.css"

export function ApiKeys() {
  const apiKeys = [
    { name: "keyname", createdOn: "21 Nov 2025, 2:31 PM", key: "••••••••••••••••" },
    { name: "keyname", createdOn: "Regular test column", key: "••••••••••••••••" },
    { name: "keyname", createdOn: "Regular test column", key: "••••••••••••••••" },
  ]

  const auditLogs = [
    {
      date: "21 Nov 2025, 2:31 PM",
      activity: "Internally_aum API key marked as DELETED",
      action: "DELETE",
      actor: "admin",
      ip: "49.249.94.196",
    },
    {
      date: "10 Nov 2025, 10:22 AM",
      activity: "API key name changed from foo_aum to top_aum",
      action: "UPDATE",
      actor: "admin",
      ip: "49.249.94.196",
    },
    {
      date: "31 Oct 2025, 4:07 PM",
      activity: "Internally_aum API key created",
      action: "CREATE",
      actor: "admin",
      ip: "49.249.94.196",
    },
  ]

  return (
    <div className="api-keys-page">
      <div className="page-header">
        <h1>API Keys</h1>
        <input type="text" placeholder="Type here..." className="search-input" />
      </div>

      <div className="api-keys-section">
        <h3>Active API Keys</h3>
        <table className="api-table">
          <thead>
            <tr>
              <th>KEY NAME</th>
              <th>CREATED ON</th>
              <th>KEY</th>
            </tr>
          </thead>
          <tbody>
            {apiKeys.map((key, idx) => (
              <tr key={idx}>
                <td>{key.name}</td>
                <td>{key.createdOn}</td>
                <td>{key.key}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="audit-logs-section">
        <h3>Audit Logs</h3>
        <button className="export-btn">Export</button>
        <table className="audit-table">
          <thead>
            <tr>
              <th>DATE AND TIME</th>
              <th>ACTIVITY</th>
              <th>ACTION</th>
              <th>ACTOR</th>
              <th>IP ADDRESS</th>
            </tr>
          </thead>
          <tbody>
            {auditLogs.map((log, idx) => (
              <tr key={idx}>
                <td>{log.date}</td>
                <td>{log.activity}</td>
                <td>
                  <span className="action-badge">{log.action}</span>
                </td>
                <td>{log.actor}</td>
                <td>{log.ip}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
