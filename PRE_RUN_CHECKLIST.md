# Pre-Run Verification Checklist

Print this out and check each item before running the app.

---

## Files & Folders ✓

### Backend Structure
- [ ] `apps/backend/` folder exists
- [ ] `apps/backend/.env` file exists with credentials
- [ ] `apps/backend/package.json` exists
- [ ] `apps/backend/server.js` exists
- [ ] `apps/backend/routes/` folder exists
- [ ] `apps/backend/middleware/` folder exists
- [ ] `apps/backend/services/` folder exists
- [ ] `apps/backend/utils/` folder exists

### Frontend Structure
- [ ] `apps/frontend/` folder exists
- [ ] `apps/frontend/src/` folder exists
- [ ] `apps/frontend/package.json` exists
- [ ] `apps/frontend/vite.config.ts` exists
- [ ] `apps/frontend/src/App.tsx` exists
- [ ] `apps/frontend/src/components/` folder exists
- [ ] `apps/frontend/src/context/` folder exists
- [ ] `apps/frontend/src/utils/` folder exists
- [ ] `apps/frontend/src/styles/` folder exists

---

## Configuration ✓

### Backend .env
- [ ] `NODE_ENV=development` ✓
- [ ] `PORT=3000` ✓
- [ ] `ALLOWED_ORIGINS` includes `http://localhost:5173` ✓
- [ ] `SUPABASE_URL` is set ✓
- [ ] `SUPABASE_SERVICE_KEY` is set ✓
- [ ] `REDIS_URL=redis://localhost:6379` ✓
- [ ] `JWT_SECRET` is set ✓
- [ ] `JWT_EXPIRES_IN=24h` ✓

### Frontend Vite Config
- [ ] Proxy configured: `'/api': 'http://localhost:3000'` ✓
- [ ] React plugin enabled ✓

---

## System Requirements ✓

### Installed
- [ ] Node.js v16+ (`node --version`)
- [ ] npm (`npm --version`)
- [ ] Redis (`redis-cli ping` should return PONG)
- [ ] MetaMask browser extension

### Available Ports
- [ ] Port 3000 is free (backend)
- [ ] Port 5173 is free (frontend)
- [ ] Port 6379 is free (Redis)

### Commands to Check
```bash
# Check Node.js
node --version

# Check npm
npm --version

# Check Redis
redis-cli ping
# Should return: PONG

# Check ports
lsof -i :3000   # Should be empty
lsof -i :5173   # Should be empty
lsof -i :6379   # Should be empty (or show redis-server)
```

---

## Dependencies ✓

### Backend Dependencies
- [ ] express
- [ ] cors
- [ ] dotenv
- [ ] siwe (Sign-In with Ethereum)
- [ ] jsonwebtoken
- [ ] redis
- [ ] @supabase/supabase-js

### Frontend Dependencies
- [ ] react
- [ ] react-dom
- [ ] ethers (or web3.js)
- [ ] typescript
- [ ] vite

**Verify:** After `pnpm install`, check `node_modules` folder exists in both backend and frontend

---

## Authentication Components ✓

### Backend Routes
- [ ] `/api/auth/nonce` endpoint exists
- [ ] `/api/auth/verify` endpoint exists
- [ ] JWT middleware exists
- [ ] SIWE verification logic exists

### Frontend Components
- [ ] `LoginPage.tsx` component exists
- [ ] `Dashboard.tsx` component exists
- [ ] `Router.tsx` component exists
- [ ] `AuthContext.tsx` exists
- [ ] `useAuthContext` hook exists
- [ ] `api.ts` utility exists
- [ ] `siwe.ts` utility exists

---

## Database Connections ✓

### Supabase
- [ ] `SUPABASE_URL` is reachable (copy link in browser)
- [ ] `SUPABASE_SERVICE_KEY` is valid format (JWT)
- [ ] `users` table exists
- [ ] `login_logs` table exists

### Redis
- [ ] Redis server running locally
- [ ] `REDIS_URL=redis://localhost:6379` is correct
- [ ] Can connect: `redis-cli ping`

---

## Before Starting Servers ✓

### Clean Start
- [ ] Clear any previous npm_modules: `rm -rf node_modules`
- [ ] Kill any processes on ports 3000, 5173
- [ ] Close browser tabs with localhost URLs

### Terminal Setup
- [ ] Open Terminal 1 (for backend)
- [ ] Open Terminal 2 (for frontend)
- [ ] Open Terminal 3 (for Redis) - optional but recommended

---

## During Startup ✓

### Backend Startup
```bash
cd apps/backend
pnpm install
pnpm run dev
```
Expected output:
```
Server running on port 3000
```

- [ ] No errors in console
- [ ] Message shows "Server running on port 3000"
- [ ] Keep terminal open

### Frontend Startup
```bash
cd apps/frontend
pnpm install
pnpm run dev
```
Expected output:
```
VITE v7.x.x ready in xxx ms
➜  Local:   http://localhost:5173/
```

- [ ] No errors in console
- [ ] Shows local URL
- [ ] Keep terminal open

---

## Browser Testing ✓

### Open Page
1. [ ] Go to `http://localhost:5173`
2. [ ] Page loads without errors
3. [ ] See "ChainGate" title
4. [ ] See "Connect your wallet" button

### Check Console
1. [ ] Open Developer Tools (F12)
2. [ ] Go to Console tab
3. [ ] No red errors
4. [ ] No CORS errors

### Check Network
1. [ ] Go to Network tab
2. [ ] Click "Connect wallet"
3. [ ] Should see request to `/api/auth/nonce`
4. [ ] Response should be `{"nonce":"..."}`

---

## MetaMask Connection ✓

### In Browser
- [ ] MetaMask extension visible
- [ ] Wallet created/imported
- [ ] Network set to preferred chain

### Test Connection
1. [ ] Click "Connect your wallet"
2. [ ] MetaMask popup appears
3. [ ] Select account to connect
4. [ ] Click "Connect"
5. [ ] No errors appear
6. [ ] Page updates (shows verifying state)

---

## Full Flow Test ✓

1. [ ] Login page loads
2. [ ] Click "Connect MetaMask"
3. [ ] MetaMask pops up
4. [ ] Approve connection
5. [ ] Page shows "Verifying..." spinner
6. [ ] MetaMask asks to sign message
7. [ ] Sign the message
8. [ ] Page shows success checkmark
9. [ ] Redirects to Dashboard
10. [ ] Dashboard shows stats, charts, tables
11. [ ] Sidebar navigation works
12. [ ] No console errors

---

## Success! ✓

If all checks pass, your system is ready:

- ✅ Backend connected to Supabase & Redis
- ✅ Frontend connected to backend via API proxy  
- ✅ Authentication flow working
- ✅ Dashboard displaying correctly
- ✅ Ready for development/testing

---

## Troubleshooting

If any step fails, check:

1. **Port in use:** Kill process: `kill -9 <PID>`
2. **Redis not running:** Start: `redis-server`
3. **Dependencies missing:** Run `pnpm install`
4. **API not connecting:** Check backend console for errors
5. **MetaMask issues:** Clear cache, refresh page

For detailed help, see `STEP_BY_STEP_RUN.md`
