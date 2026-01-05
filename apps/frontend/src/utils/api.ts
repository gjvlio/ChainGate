// API service for communicating with backend
const API_BASE = "/api"

export const apiService = {
  // Authentication endpoints
  getNonce: async (): Promise<{ nonce: string }> => {
    const response = await fetch(`${API_BASE}/auth/nonce`)
    if (!response.ok) throw new Error("Failed to get nonce")
    return response.json()
  },

  verify: async (
    message: string,
    signature: string,
    flow_id?: string | null,
  ): Promise<{
    token: string;
    user: { walletAddress: string; role: string };
    auth_code?: string;
    redirect_uri?: string;
    state?: string;
  }> => {
    const response = await fetch(`${API_BASE}/auth/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, signature, flow_id }),
    })
    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || "Verification failed")
    }
    return response.json()
  },

  // Token management
  getToken: (): string | null => {
    // Store token in sessionStorage instead of localStorage for better security
    return sessionStorage.getItem("authToken")
  },

  setToken: (token: string): void => {
    sessionStorage.setItem("authToken", token)
  },

  clearToken: (): void => {
    sessionStorage.removeItem("authToken")
  },

  getAuthHeader: (): Record<string, string> => {
    const token = apiService.getToken()
    return token ? { Authorization: `Bearer ${token}` } : {}
  },

  getAnalytics: async () => {
    const token = apiService.getToken()
    const response = await fetch(`${API_BASE}/analytics/overview`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    if (!response.ok) throw new Error("Failed to fetch analytics")
    return response.json()
  },

  getSecurityFeed: async () => {
    const token = apiService.getToken()
    const response = await fetch(`${API_BASE}/analytics/feed`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    if (!response.ok) throw new Error("Failed to fetch security feed")
    return response.json()
  },
}
