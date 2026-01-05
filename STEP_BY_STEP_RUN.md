# ChainGate - Step by Step Installation & Run Guide

## Prerequisites
Before starting, make sure you have:
- **Node.js** (v16+) - Download from https://nodejs.org/
- **npm** or **yarn** package manager
- **MetaMask** browser extension (for wallet testing)
- **Redis** running locally (for caching)

---

## Step 1: Extract the ZIP File

1. Download the ZIP file
2. Extract it to a folder on your computer
3. Open the folder - you should see:
   - `apps/backend/` - Node.js Express API
   - `apps/frontend/` - React application
   - Other configuration files

---

## Step 2: Setup Backend

### 2.1 Navigate to Backend Directory
```bash
cd apps/backend
```

### 2.2 Install Dependencies
```bash
pnpm install
```
This will install all required packages (express, cors, dotenv, siwe, jwt, etc.)

### 2.3 Verify .env File
The `.env` file already exists with these settings:
```
NODE_ENV=development
PORT=3000
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
SUPABASE_URL=https://dbkfvcgyipukuwijltvz.supabase.co
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
REDIS_URL=redis://localhost:6379
JWT_SECRET=3244731a1a5e5656bba3c17111d055f60866beb4ac134d1d76ddbadaaf9c6fe6c012ccf3
JWT_EXPIRES_IN=24h
```

**Important:** Make sure Redis is running locally before starting the backend:
```bash
# If Redis is installed, run in a separate terminal:
redis-server
```

### 2.4 Start Backend Server
```bash
pnpm run dev
```

You should see:
```
Server running on port 3000
```

**Keep this terminal open.**

---

## Step 3: Setup Frontend

### 3.1 Open New Terminal and Navigate to Frontend
```bash
cd apps/frontend
```

### 3.2 Install Dependencies
```bash
pnpm install
```

### 3.3 Verify Vite Config
The Vite config already has the proxy setup:
```javascript
server: {
  proxy: {
    '/api': 'http://localhost:3000'
  }
}
```
This means all API calls are automatically forwarded to the backend.

### 3.4 Start Frontend Dev Server
```bash
pnpm run dev
```

You should see:
```
VITE v7.x.x ready in xxx ms

➜  Local:   http://localhost:5173/
```

---

## Step 4: Open in Browser

1. Open your browser and go to:
   ```
   http://localhost:5173
   ```

2. You should see the **ChainGate Login Page** with:
   - "Connect your wallet" button
   - MetaMask wallet option
   - Other wallet options

---

## Step 5: Test the Login Flow

### 5.1 Connect Wallet
- Click "Connect MetaMask"
- MetaMask will pop up asking to connect your wallet
- Approve the connection

### 5.2 Sign Message
- The page will show "Verifying..." state
- MetaMask will ask you to sign a message
- Click "Sign" to proceed

### 5.3 See Dashboard
- After successful verification, you'll see the **Dashboard**
- Left sidebar with navigation options:
  - Overview (with stats, charts)
  - Security Feed (incidents)
  - User Management (authors table)
  - Roles and Permissions
  - API Keys

---

## Step 6: How Data Flows

```
User connects wallet (MetaMask)
              ↓
Frontend gets nonce from backend (/api/auth/nonce)
              ↓
User signs message in MetaMask
              ↓
Frontend sends signature to backend (/api/auth/verify)
              ↓
Backend verifies SIWE message
              ↓
Backend checks security (AI)
              ↓
Backend creates user in Supabase (if new)
              ↓
Backend issues JWT token
              ↓
Frontend stores token in sessionStorage
              ↓
Frontend redirects to Dashboard
              ↓
All Dashboard data is fetched with JWT auth
```

---

## Step 7: Troubleshooting

### Backend won't start
- Make sure Redis is running: `redis-server`
- Check port 3000 is not in use: `lsof -i :3000`
- Kill process if needed: `kill -9 <PID>`

### Frontend won't start
- Check port 5173 is not in use: `lsof -i :5173`
- Clear node_modules and try again:
  ```bash
  rm -rf node_modules
  pnpm install
  pnpm run dev
  ```

### API calls failing
- Check backend is running on port 3000
- Check Supabase credentials in .env are correct
- Check ALLOWED_ORIGINS includes http://localhost:5173

### MetaMask not connecting
- Make sure MetaMask extension is installed
- Try refreshing the page
- Clear browser cache and try again

---

## Step 8: File Structure

```
ChainGate/
├── apps/
│   ├── backend/
│   │   ├── .env (configuration)
│   │   ├── server.js (entry point)
│   │   ├── routes/auth.js (SIWE endpoints)
│   │   ├── middleware/requireAuth.js (JWT verification)
│   │   ├── services/aiSecurity.js (security checks)
│   │   └── utils/db.js (Supabase & Redis)
│   │
│   └── frontend/
│       ├── src/
│       │   ├── App.tsx (main app)
│       │   ├── components/
│       │   │   ├── LoginPage.tsx (5-state auth flow)
│       │   │   ├── Dashboard.tsx (main dashboard)
│       │   │   ├── Sidebar.tsx (navigation)
│       │   │   └── dashboard/ (page components)
│       │   ├── context/AuthContext.tsx (state)
│       │   ├── utils/api.ts (API client)
│       │   └── styles/ (CSS files)
│       │
│       ├── vite.config.ts (configured with proxy)
│       └── package.json
│
└── STEP_BY_STEP_RUN.md (this file)
```

---

## Step 9: What Each Page Does

### Login Page
- Shows 5 authentication states:
  1. **Auth Server** - Initial state with MetaMask option
  2. **Wallets** - List of wallet providers
  3. **Verifying** - Signing the SIWE message
  4. **Blocked** - If security system blocks login
  5. **Successful** - Verified, redirects to dashboard

### Dashboard
- **Overview** - Stats cards (total users, sessions), risk trends chart, wallet providers pie chart
- **Security Feed** - Incident counters, AI confidence gauge, security logs with actions
- **User Management** - Table of users/authors with roles and actions
- **Roles & Permissions** - Permission management interface
- **API Keys** - API key management and audit logs

---

## Step 10: Next Steps

Once everything is working:

1. **Test with your own wallet address**
   - Each wallet gets auto-registered as "user" role
   
2. **Change user roles** (if you have admin access)
   - Go to User Management
   - Promote/demote users
   
3. **Monitor security**
   - Go to Security Feed
   - View login attempts and security events

4. **Deploy to production**
   - Backend: Deploy to Heroku, Railway, or similar
   - Frontend: Deploy to Vercel, Netlify, or similar
   - Update ALLOWED_ORIGINS in .env

---

## All Done! 🎉

Your ChainGate application is now running with:
- Web3 authentication (SIWE)
- JWT token management
- Real-time security monitoring
- Supabase data storage
- Redis caching
- Professional admin dashboard

For issues or questions, refer to the troubleshooting section above.
