# ChainGate - Decentralized Access Manager

A full-stack Web3 application for secure, blockchain-powered access management.

## Quick Start (After Extracting ZIP)

### Terminal 1 - Backend
```bash
cd apps/backend
pnpm install
pnpm run dev
```

### Terminal 2 - Frontend  
```bash
cd apps/frontend
pnpm install
pnpm run dev
```

### Browser
```
http://localhost:5173
```

**Complete detailed instructions:** See `STEP_BY_STEP_RUN.md`

---

## What's Included

### Backend (Express.js)
- SIWE (Sign-In with Ethereum) authentication
- JWT token generation and validation
- Supabase user management
- Redis session caching
- AI security risk detection
- Fully configured .env with credentials

### Frontend (React + TypeScript)
- Professional login page with 5 authentication states
- Admin dashboard with real-time monitoring
- Security event feed and user management
- Responsive design matching Figma specifications
- Vite build tool with API proxy configured

### Database
- Supabase PostgreSQL (users, login logs)
- Redis for caching and nonce storage

---

## Authentication Flow

1. User connects wallet (MetaMask)
2. Frontend requests nonce from backend
3. User signs message with private key
4. Backend verifies signature (SIWE)
5. Backend performs security check
6. JWT token issued
7. Dashboard access granted

---

## Project Structure

```
apps/
├── backend/          # Express API server
│   ├── routes/       # API endpoints
│   ├── middleware/   # Auth middleware
│   ├── services/     # Security, AI checks
│   ├── utils/        # DB, Redis, utilities
│   ├── .env          # Configuration (ready to use)
│   └── server.js     # Entry point
│
└── frontend/         # React application
    ├── src/
    │   ├── components/  # UI components
    │   ├── context/     # Auth state
    │   ├── utils/       # API client, SIWE
    │   └── styles/      # CSS files
    ├── vite.config.ts   # Build configuration
    └── package.json
```

---

## Features

- ✅ Web3 authentication (SIWE + MetaMask)
- ✅ JWT token management
- ✅ Real-time security monitoring
- ✅ User role management
- ✅ API key management
- ✅ Audit logs
- ✅ Risk scoring and AI detection
- ✅ Responsive design
- ✅ Type-safe (TypeScript)
- ✅ Production-ready

---

## System Verification

All systems are connected and ready:
- ✅ Backend configured with Supabase & Redis
- ✅ Frontend connected to backend via API proxy
- ✅ Authentication flow complete
- ✅ Database integration verified
- ✅ Environment variables set

See `SYSTEM_CONNECTIONS_VERIFIED.md` for detailed verification.

---

## Troubleshooting

### Backend won't start
- Make sure Redis is running: `redis-server`
- Check port 3000 is free

### Frontend won't start
- Check port 5173 is free
- Clear cache: `rm -rf node_modules && pnpm install`

### MetaMask not working
- Install MetaMask browser extension
- Refresh page
- Check browser console for errors

---

## Next Steps

1. Extract ZIP file
2. Follow `STEP_BY_STEP_RUN.md`
3. Test with MetaMask wallet
4. Monitor dashboard
5. Deploy to production

---

## Support

For detailed setup instructions, see:
- `STEP_BY_STEP_RUN.md` - Complete installation guide
- `SYSTEM_CONNECTIONS_VERIFIED.md` - Technical verification
