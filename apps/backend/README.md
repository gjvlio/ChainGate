# Decentralized Access Manager (Backend)

A secure, production-ready Node.js Express backend for a Decentralized Access Manager middleware. This system leverages **Sign-In with Ethereum (SIWE)** for authentication and includes an **AI-driven Security Engine** for anomaly detection.

##  Features

*   **Wallet Authentication**: Secure login using Ethereum wallets (SIWE standard).
*   **AI Security Engine**:
    *   **Bot Detection**: Analyzes reaction time between nonce generation and signing.
    *   **Geo-Velocity Checks**: Detects impossible travel scenarios (mocked logic).
    *   **Device Fingerprinting**: Flags high-risk logins from new devices for Admin users.
*   **Session Management**:
    *   **Redis**: Stores ephemeral nonces with expiration.
    *   **JWT**: Stateless authentication tokens for API access.
*   **Database**: Supabase (PostgreSQL) for user data and audit logs.

##  Tech Stack

*   **Runtime**: Node.js
*   **Framework**: Express.js
*   **Database**: Supabase (PostgreSQL)
*   **Cache**: Redis (ioredis)
*   **Cryptography**: ethers (v6), siwe
*   **Auth**: JSON Web Tokens (jsonwebtoken)

## 📂 Project Structure

```
├── middleware/
│   └── requireAuth.js       # JWT Verification Middleware
├── routes/
│   └── auth.js              # Auth endpoints (Nonce, Verify)
├── services/
│   └── aiSecurity.js        # Anomaly Detection Engine (Bot, Geo-Velocity)
├── utils/
│   └── db.js                # Database & Cache Client Initialization
├── .env.example             # Environment variables template
├── .gitignore               # Git ignore rules
├── package.json             # Dependencies
└── server.js                # Main entry point
```

##  Setup & Installation

1.  **Prerequisites**
    *   Node.js (v16+)
    *   Redis Server running locally or remotely
    *   Supabase Project

2.  **Install Dependencies**
    `ash
    npm install
    `

3.  **Environment Configuration**
    Create a .env file in the root directory:
    `env
    PORT=3000
    SUPABASE_URL=your_supabase_url
    SUPABASE_KEY=your_supabase_service_role_key
    REDIS_URL=redis://localhost:6379
    JWT_SECRET=your_super_secret_jwt_key
    `

4.  **Database Schema (Supabase)**
    Ensure your Supabase project has the following tables:
    *   users: wallet_address (text, PK), 
ole (text), created_at (timestamptz), last_login (timestamptz)
    *   login_logs: id (int8, PK), wallet_address (text), ip_address (text), user_agent (text), 	imestamp (timestamptz), status (text)

5.  **Run the Server**
    `ash
    # Development
    npm run dev

    # Production
    npm start
    `

##  API Endpoints

### 1. Get Nonce
Generates a random nonce for the client to sign.
*   **URL**: GET /api/auth/nonce
*   **Response**: { "nonce": "..." }

### 2. Verify Signature & Login
Verifies the SIWE message, runs security checks, and issues a JWT.
*   **URL**: POST /api/auth/verify
*   **Body**:
    `json
    {
      "message": "SIWE message string...",
      "signature": "0x..."
    }
    `
*   **Response (Success)**:
    `json
    {
      "token": "jwt_token...",
      "user": { "walletAddress": "0x...", "role": "user" },
      "securityStatus": "ALLOW"
    }
    `
*   **Response (Blocked)**: 403 Forbidden

##  Security Logic Details

The services/aiSecurity.js module evaluates every login attempt:

1.  **Bot Detection**: If the time between GET /nonce and POST /verify is **< 100ms**, the request is blocked as a bot.
2.  **Geo-Velocity**: Checks if the user logged in from a different IP/Country within an impossible timeframe (< 10 mins).
3.  **New Device Check**: If an **Admin** logs in from a User-Agent never seen before for that wallet, the risk score increases significantly.

## 📄 License

This project is licensed under the MIT License.
