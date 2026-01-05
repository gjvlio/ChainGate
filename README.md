# ChainGate - Passwordless OAuth 2.0 Middleware

A secure, passwordless authentication middleware using Ethereum wallets and an AI-driven security engine. ChainGate enables developers to integrate blockchain-based authentication into their applications via OAuth 2.0.

## Features

- ✅ **OAuth 2.0 Authorization Server** - Full OAuth 2.0 implementation for third-party apps
- ✅ **Sign-In with Ethereum (SIWE)** - Passwordless authentication using wallet signatures
- ✅ **AI Security Engine** - Real-time threat detection and bot prevention
- ✅ **Developer Dashboard** - Manage OAuth applications and view security analytics
- ✅ **Demo Client** - Example integration for testing the OAuth flow
- ✅ **Real-time Analytics** - Security feed with blocked attempts and threat metrics

## Quick Start

### Prerequisites

- Node.js 18+ installed
- `pnpm` package manager
- Redis running locally (`redis-server`)
- Supabase account with database configured
- MetaMask browser extension

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Configure Environment

Create `apps/backend/.env`:
```env
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_KEY=your_service_key
REDIS_URL=redis://localhost:6379
JWT_SECRET=your_jwt_secret
FRONTEND_URL=http://localhost:5173
```

### 3. Setup Database

Run this SQL in your Supabase SQL Editor:

```sql
CREATE TABLE IF NOT EXISTS applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id TEXT UNIQUE NOT NULL,
    client_secret TEXT NOT NULL,
    name TEXT NOT NULL,
    redirect_uris TEXT[] NOT NULL,
    owner_wallet TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_applications_client_id ON applications(client_id);
```

### 4. Start Services

**Terminal 1 - Backend:**
```bash
cd apps/backend
pnpm start
```

**Terminal 2 - Frontend:**
```bash
cd apps/frontend
pnpm dev
```

**Frontend:** http://localhost:5173

## OAuth Flow Guide

### Register Your Application

1. Go to **ChainGate Dashboard** (http://localhost:5173/admin)
2. Sign in with your Ethereum wallet
3. Navigate to **My Apps** in the sidebar
4. Click **Create New Application**
5. Enter:
   - **Name**: Your app name (e.g., "Demo Shop")
   - **Redirect URI**: Your callback URL (e.g., `http://localhost:4000/callback`)
6. Copy the **Client ID** and **Client Secret**

### Test OAuth Flow with Demo Client

1. Configure the demo client:
   ```bash
   cd apps/demo-client
   cp .env.example .env
   # Edit .env with your Client ID and Secret
   ```

2. Start the demo client:
   ```bash
   pnpm install
   pnpm start
   ```

3. Visit http://localhost:4000
4. Click "Login with ChainGate"
5. Authorize with your wallet
6. Get redirected back with your profile!

## Security System

### Test the AI Security Engine

Run the attack simulation to see security features in action:

```bash
node apps/backend/scripts/simulate-attack.js
```

This will:
- Create a legitimate user registration
- Simulate a bot attack with malicious User-Agent
- Get blocked by the security system
- Log the event in the dashboard

Check your **Dashboard → Security Feed** to see the blocked attempt!

## Project Structure

```
apps/
├── backend/              # Express.js OAuth server
│   ├── routes/
│   │   ├── auth.js      # SIWE authentication
│   │   ├── oauth.js     # OAuth 2.0 endpoints
│   │   ├── apps.js      # Application management
│   │   └── analytics.js # Dashboard analytics
│   ├── services/
│   │   └── aiSecurity.js # AI threat detection
│   └── scripts/
│       └── simulate-attack.js # Security testing
│
├── frontend/             # React dashboard
│   └── src/
│       └── components/
│           ├── LoginPage.tsx
│           └── dashboard/
│               ├── Overview.tsx
│               ├── MyApps.tsx
│               └── SecurityFeed.tsx
│
└── demo-client/          # OAuth integration example
    └── server.js         # Express demo app
```

## API Endpoints

### OAuth 2.0
- `GET /api/oauth/authorize` - Initiate OAuth flow
- `POST /api/oauth/token` - Exchange code for token
- `GET /api/oauth/userinfo` - Get user profile

### Authentication
- `GET /api/auth/nonce` - Get signing nonce
- `POST /api/auth/verify` - Verify SIWE signature

### Application Management
- `GET /api/apps` - List your apps
- `POST /api/apps` - Register new app

### Analytics
- `GET /api/analytics/overview` - Dashboard stats
- `GET /api/analytics/feed` - Security event logs

## Tech Stack

- **Backend**: Express.js, Node.js
- **Frontend**: React, TypeScript, Vite
- **Database**: Supabase (PostgreSQL)
- **Cache**: Redis
- **Auth**: SIWE (Sign-In with Ethereum)
- **Web3**: ethers.js
- **Security**: Custom AI risk scoring engine

## Troubleshooting

### Backend won't start
- Ensure Redis is running: `redis-server`
- Check Supabase credentials in `.env`
- Verify port 3000 is available

### Frontend won't start
- Check port 5173 is available
- Clear cache: `rm -rf node_modules && pnpm install`

### OAuth flow fails
- Verify redirect URI matches exactly (including protocol and port)
- Check Client ID and Secret are correct
- Ensure backend is running and accessible

### MetaMask not connecting
- Install MetaMask browser extension
- Refresh the page
- Check browser console for errors

## License

MIT
