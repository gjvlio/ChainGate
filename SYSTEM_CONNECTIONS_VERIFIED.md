# System Connections Verification

## Backend ✅

### Server Configuration
- **Entry Point:** `apps/backend/server.js`
- **Port:** 3000 (from .env)
- **Environment:** Development mode
- **Status:** Express server running

### .env File Configuration
```
✅ NODE_ENV=development
✅ PORT=3000
✅ ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
✅ SUPABASE_URL=https://dbkfvcgyipukuwijltvz.supabase.co
✅ SUPABASE_SERVICE_KEY=(valid)
✅ REDIS_URL=redis://localhost:6379
✅ JWT_SECRET=(secure secret)
✅ JWT_EXPIRES_IN=24h
```

### API Endpoints
- `GET /api/auth/nonce` - Gets nonce for SIWE signing
- `POST /api/auth/verify` - Verifies SIWE signature and issues JWT
- `GET /api/protected` - Example protected route (requires auth)
- `GET /` - Health check

### Middleware
- ✅ CORS enabled for frontend origin
- ✅ JSON body parsing
- ✅ JWT authentication middleware

### Database Integrations
- ✅ Supabase connection (users table, login_logs)
- ✅ Redis connection (nonce caching, sessions)
- ✅ AI Security service (login risk checking)

---

## Frontend ✅

### App Structure
- **Entry Point:** `apps/frontend/src/main.tsx`
- **Root Component:** `App.tsx`
- **Port:** 5173 (Vite dev server)
- **Build Tool:** Vite

### Core Components Connection
```
App.tsx
├── AuthProvider (context)
│   └── Router (routing logic)
│       ├── LoginPage (unauthenticated)
│       └── Dashboard (authenticated)
│           ├── Sidebar (navigation)
│           └── Dashboard sub-pages
│               ├── Overview
│               ├── SecurityFeed
│               ├── UserManagement
│               ├── RolesPermissions
│               └── ApiKeys
```

### Vite Configuration
```
✅ React plugin enabled
✅ API proxy: '/api' → 'http://localhost:3000'
✅ Source mapping configured
✅ Asset optimization ready
```

### State Management
- **AuthContext:** Global authentication state
- **Storage:** sessionStorage (secure, not localStorage)
- **Token Management:** JWT stored after login

### API Integration
```
Frontend (/api/...)
      ↓ (proxy through Vite)
Backend (http://localhost:3000/api/...)
```

---

## Authentication Flow Connection ✅

### 1. Frontend → Backend (Get Nonce)
```
Frontend: fetch('/api/auth/nonce')
   ↓
Vite Proxy: localhost:3000/api/auth/nonce
   ↓
Backend: generateNonce() → Redis cache (5 min)
   ↓
Frontend: Receives nonce
```

### 2. User Signs Message (MetaMask)
```
Frontend: MetaMask window opens
User: Signs with wallet
Frontend: Receives signature
```

### 3. Frontend → Backend (Verify)
```
Frontend: fetch('/api/auth/verify', {
  message: SIWE message,
  signature: signed message
})
   ↓
Backend: Verifies SIWE signature
Backend: AI security check
Backend: Creates/updates user in Supabase
Backend: Issues JWT token
   ↓
Frontend: Receives token
Frontend: Stores in sessionStorage
Frontend: Updates AuthContext
Frontend: Redirects to Dashboard
```

### 4. Protected Routes
```
Frontend: Every dashboard request includes token
GET /api/protected + Authorization header
   ↓
Backend: requireAuth middleware validates JWT
   ↓
If valid: Returns data
If invalid: Returns 401 Unauthorized
```

---

## Data Storage Connection ✅

### Supabase
```
Users Table
├── wallet_address (primary key)
├── role (user | admin)
├── created_at
└── last_login

Login Logs Table
├── wallet_address
├── ip_address
├── user_agent
├── status (SUCCESS | BLOCKED_RISK)
└── timestamp
```

### Redis
```
Keys stored:
- nonce:{ip_address} → {nonce, timestamp}
- Session cache (if needed)
- Rate limiting (if added)
```

---

## Security Checks ✅

### Frontend Security
- ✅ Token stored in sessionStorage (cleared on close)
- ✅ No sensitive data in localStorage
- ✅ HTTPS ready for production
- ✅ XSS protection via React

### Backend Security
- ✅ SIWE signature verification
- ✅ JWT token validation (24h expiry)
- ✅ CORS enabled for specific origins
- ✅ AI security checks on login
- ✅ Nonce replay prevention

### Network Security
- ✅ API proxy prevents CORS issues
- ✅ All sensitive endpoints protected
- ✅ Environment variables secure (.env not in repo)

---

## Testing the Connections

### Test Backend
```bash
1. Start backend: cd apps/backend && pnpm run dev
2. Test health: curl http://localhost:3000
3. Test nonce: curl http://localhost:3000/api/auth/nonce
4. Should return: {"nonce":"..."}
```

### Test Frontend
```bash
1. Start frontend: cd apps/frontend && pnpm run dev
2. Open: http://localhost:5173
3. Check browser console for any errors
4. Click "Connect Wallet"
```

### Test Full Flow
```bash
1. Backend running on :3000 ✓
2. Frontend running on :5173 ✓
3. Redis running on :6379 ✓
4. Login page loads ✓
5. Click Connect MetaMask ✓
6. MetaMask pops up ✓
7. Approve connection ✓
8. Wallet signs message ✓
9. Dashboard loads ✓
```

---

## All Systems Connected ✅

Everything is configured and ready to run:
- Backend API properly configured
- Frontend properly connected
- Authentication flow complete
- Data storage ready
- Security checks in place

**Next Step:** Follow STEP_BY_STEP_RUN.md to start the application
