import { useState, useEffect } from "react"
import { apiService } from "../../utils/api"
import "../../styles/api-keys.css"

interface AppData {
    id: string
    name: string
    client_id: string
    client_secret: string
    redirect_uris: string[]
    created_at: string
}

export function MyApps() {
    const [apps, setApps] = useState<AppData[]>([])
    const [loading, setLoading] = useState(true)
    const [showCreate, setShowCreate] = useState(false)
    const [newAppName, setNewAppName] = useState("")
    const [newRedirectUri, setNewRedirectUri] = useState("")

    useEffect(() => {
        fetchApps()
    }, [])

    const fetchApps = async () => {
        try {
            const token = apiService.getToken()
            const res = await fetch("/api/apps", {
                headers: { Authorization: `Bearer ${token}` }
            })
            if (res.ok) {
                const data = await res.json()
                setApps(data)
            }
        } catch (error) {
            console.error("Failed to fetch apps", error)
        } finally {
            setLoading(false)
        }
    }

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const token = apiService.getToken()
            const res = await fetch("/api/apps", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    name: newAppName,
                    redirect_uris: [newRedirectUri]
                })
            })

            if (res.ok) {
                setShowCreate(false)
                setNewAppName("")
                setNewRedirectUri("")
                fetchApps()
            }
        } catch (error) {
            console.error("Failed to create app", error)
        }
    }

    return (
        <div className="api-keys-page">
            <div className="page-header">
                <h1>My Applications</h1>
                <button className="btn-create" onClick={() => setShowCreate(!showCreate)} style={{
                    padding: "8px 16px",
                    background: "var(--primary)",
                    border: "none",
                    borderRadius: "4px",
                    color: "white",
                    cursor: "pointer"
                }}>
                    {showCreate ? "Cancel" : "+ New App"}
                </button>
            </div>

            {showCreate && (
                <div className="create-app-form" style={{
                    background: "rgba(255,255,255,0.05)",
                    padding: "20px",
                    borderRadius: "8px",
                    marginBottom: "20px"
                }}>
                    <h3>Register New Application</h3>
                    <form onSubmit={handleCreate} style={{ display: "flex", flexDirection: "column", gap: "10px", maxWidth: "400px" }}>
                        <input
                            type="text"
                            placeholder="App Name (e.g. My Demo Store)"
                            value={newAppName}
                            onChange={e => setNewAppName(e.target.value)}
                            required
                            className="search-input"
                        />
                        <input
                            type="url"
                            placeholder="Redirect URI (e.g. http://localhost:4000/callback)"
                            value={newRedirectUri}
                            onChange={e => setNewRedirectUri(e.target.value)}
                            required
                            className="search-input"
                        />
                        <button type="submit" style={{
                            padding: "10px",
                            background: "var(--primary)",
                            color: "white",
                            border: "none",
                            borderRadius: "4px",
                            cursor: "pointer"
                        }}>Create App</button>
                    </form>
                </div>
            )}

            <div className="api-keys-section">
                <table className="api-table">
                    <thead>
                        <tr>
                            <th>APP NAME</th>
                            <th>CLIENT ID</th>
                            <th>REDIRECT URI</th>
                            <th>SECRET (Click to Copy)</th>
                        </tr>
                    </thead>
                    <tbody>
                        {apps.map((app) => (
                            <tr key={app.id}>
                                <td>{app.name}</td>
                                <td style={{ fontFamily: "monospace" }}>{app.client_id}</td>
                                <td>{app.redirect_uris[0]}</td>
                                <td
                                    style={{ fontFamily: "monospace", cursor: "pointer" }}
                                    onClick={() => navigator.clipboard.writeText(app.client_secret)}
                                    title="Click to copy"
                                >
                                    ••••••••••••••••
                                </td>
                            </tr>
                        ))}
                        {apps.length === 0 && !loading && (
                            <tr>
                                <td colSpan={4} style={{ textAlign: "center", padding: "20px" }}>No applications found. Create one to get started!</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
