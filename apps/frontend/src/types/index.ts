// Type definitions for ChainGate frontend
export interface User {
  walletAddress: string
  role: "user" | "admin"
}

export interface AuthResponse {
  token: string
  user: User
  securityStatus: string
}

export interface NonceResponse {
  nonce: string
}

export interface SecurityEvent {
  id: string
  walletAddress: string
  eventType: string
  timestamp: string
  status: string
  details?: string
}

export interface UserListItem {
  id: string
  walletAddress: string
  role: "user" | "admin"
  createdAt: string
  lastLogin: string
}
