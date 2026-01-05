"use client"

import { useState } from "react"
import { useAuth } from "../hooks/useAuth"
import { apiService } from "../utils/api"
import { siweUtils } from "../utils/siwe"
import "../styles/login.css"

type LoginState = "auth-server" | "wallets" | "verifying" | "blocked" | "successful"

const WALLET_OPTIONS = [
  { name: "MetaMask", id: "metamask" },
  { name: "Rainbow", id: "rainbow" },
  { name: "Coinbase Wallet", id: "coinbase" },
  { name: "Wallet Connect", id: "walletconnect" },
]

export function LoginPage({ onLoginSuccess }: { onLoginSuccess: () => void }) {
  const { login } = useAuth()
  const [state, setState] = useState<LoginState>("auth-server")
  const [selectedWallet, setSelectedWallet] = useState<string | null>(null)
  const [walletAddress, setWalletAddress] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleConnectWallet = async (walletId: string) => {
    setSelectedWallet(walletId)
    setState("verifying")
    setLoading(true)
    setError(null)

    try {
      // Simulate connection delay
      await new Promise((resolve) => setTimeout(resolve, 1500))

      // Connect wallet
      const address = await siweUtils.connectWallet()
      setWalletAddress(address)

      // Get nonce and sign message
      const { nonce } = await apiService.getNonce()
      const message = siweUtils.createSIWEMessage(address, nonce)
      const signature = await siweUtils.signMessage(message)

      // Get flow_id from URL
      const params = new URLSearchParams(window.location.search)
      const flowId = params.get("flow_id")

      // Verify with backend
      const result = await apiService.verify(message, signature, flowId)
      const { token, user } = result

      // Success!
      setState("successful")
      setLoading(false)

      // Auto-navigate after success
      setTimeout(() => {
        // Handle OAuth Redirect
        if (result.auth_code && result.redirect_uri) {
          const redirectUrl = new URL(result.redirect_uri)
          redirectUrl.searchParams.set("code", result.auth_code)
          if (result.state) {
            redirectUrl.searchParams.set("state", result.state)
          }
          window.location.href = redirectUrl.toString()
          return
        }

        login(user.walletAddress, token, user.role)
        onLoginSuccess()
      }, 1500)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Authentication failed"

      // Check if it's a security issue
      if (errorMessage.includes("security") || errorMessage.includes("blocked")) {
        setState("blocked")
      } else {
        setState("blocked")
      }

      setError(errorMessage)
      setLoading(false)
    }
  }

  const handleRetry = () => {
    setState("auth-server")
    setSelectedWallet(null)
    setWalletAddress(null)
    setError(null)
  }

  return (
    <div className="login-container">
      {/* Auth Server State */}
      {state === "auth-server" && (
        <div className="login-card">
          <div className="login-stage-label">Auth Server</div>

          <div className="login-header">
            <div className="chaingate-logo">
              <span className="logo-badge">CG</span>
              <div>
                <h1>CHAINGATE</h1>
                <p>Decentralized Access Manager</p>
              </div>
            </div>
          </div>

          <div className="login-content">
            <div className="connect-box">
              <h2>Connect your wallet</h2>

              <div className="security-status">
                <div className="status-item ready">
                  <span className="status-icon">✓</span>
                  <span>Security check ready</span>
                  <span className="status-badge ready-badge">Live Risk</span>
                </div>
              </div>

              <button className="btn btn-connect-wallet" onClick={() => setState("wallets")}>
                Connect MetaMask
                <span className="arrow">→</span>
              </button>

              <p className="footer-text">Continue as Guest (Demo App)</p>
            </div>
          </div>
        </div>
      )}

      {/* Wallets State */}
      {state === "wallets" && (
        <div className="login-card">
          <div className="login-stage-label">Wallets</div>

          <div className="login-header">
            <div className="chaingate-logo">
              <span className="logo-badge">CG</span>
              <div>
                <h1>CHAINGATE</h1>
                <p>Decentralized Access Manager</p>
              </div>
            </div>
          </div>

          <div className="login-content">
            <div className="wallets-box">
              <h2>Connect your wallet</h2>

              <div className="wallet-list">
                {WALLET_OPTIONS.map((wallet) => (
                  <button
                    key={wallet.id}
                    className="wallet-option"
                    onClick={() => handleConnectWallet(wallet.id)}
                    disabled={loading}
                  >
                    {wallet.name}
                    <span className="arrow">→</span>
                  </button>
                ))}
              </div>

              <p className="footer-text">Continue as Guest (Demo App)</p>
            </div>
          </div>
        </div>
      )}

      {/* Verifying State */}
      {state === "verifying" && (
        <div className="login-card">
          <div className="login-stage-label">Verifying</div>

          <div className="login-header">
            <div className="chaingate-logo">
              <span className="logo-badge">CG</span>
              <div>
                <h1>CHAINGATE</h1>
                <p>Decentralized Access Manager</p>
              </div>
            </div>
          </div>

          <div className="login-content">
            <div className="connect-box">
              <h2>Connect your wallet</h2>

              <div className="verification-message">
                <div className="message-icon">⏳</div>
                <p className="message-text">Generating your new SIWE signature</p>
                <p className="message-subtext">Signing in to your Web3 encrypted identity</p>
              </div>

              <button className="btn btn-verifying" disabled>
                <span className="spinner"></span>
                Verifying...
              </button>

              <p className="footer-text">Continue as Guest (Demo App)</p>
            </div>
          </div>
        </div>
      )}

      {/* Blocked State */}
      {state === "blocked" && (
        <div className="login-card">
          <div className="login-stage-label">Blocked</div>

          <div className="login-header">
            <div className="chaingate-logo">
              <span className="logo-badge">CG</span>
              <div>
                <h1>CHAINGATE</h1>
                <p>Decentralized Access Manager</p>
              </div>
            </div>
          </div>

          <div className="login-content">
            <div className="connect-box">
              <h2>Connect your wallet</h2>

              <div className="error-alert">
                <span className="alert-icon">⚠️</span>
                <div className="alert-content">
                  <p className="alert-title">Analyzing Wallet Behavior</p>
                  <p className="alert-message">{error || "Suspicious activity detected"}</p>
                </div>
              </div>

              <button className="btn btn-retry" onClick={handleRetry}>
                Try Again
              </button>

              <p className="footer-text">Continue as Guest (Demo App)</p>
            </div>
          </div>
        </div>
      )}

      {/* Successful State */}
      {state === "successful" && (
        <div className="login-card successful">
          <div className="login-stage-label">Successful</div>

          <div className="login-header">
            <div className="chaingate-logo">
              <span className="logo-badge">CG</span>
              <div>
                <h1>CHAINGATE</h1>
                <p>Decentralized Access Manager</p>
              </div>
            </div>
          </div>

          <div className="login-content">
            <div className="connect-box success-box">
              <h2>Connect your wallet</h2>

              <div className="success-message">
                <span className="success-icon">✓</span>
                <p className="success-title">Verification Successful!</p>
                <p className="success-text">Authentication complete, redirecting you now...</p>
              </div>

              <button className="btn btn-success" disabled>
                Go to Dashboard
              </button>

              <p className="footer-text">Continue as Guest (Demo App)</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
