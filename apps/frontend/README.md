# ChainGate Frontend

A React + TypeScript frontend for the ChainGate decentralized access management platform. Built with Vite and integrated with Web3 wallet authentication using Sign-In with Ethereum (SIWE).

## Features

- **Wallet Authentication**: Connect MetaMask or any EIP-1193 compatible wallet
- **SIWE Integration**: Cryptographically secure Sign-In with Ethereum flow
- **Admin Dashboard**: Monitor security events and manage users with role-based access control
- **Role Management**: Promote/demote users between admin and user roles
- **Security Monitoring**: Real-time security event feed with threat detection status
- **Responsive Design**: Mobile-first design that works on all devices

## Project Structure

```
apps/frontend/
├── src/
│   ├── components/
│   │   ├── LoginPage.tsx         # SIWE authentication flow
│   │   ├── Dashboard.tsx         # Main dashboard container
│   │   ├── Sidebar.tsx           # Navigation sidebar
│   │   ├── Router.tsx            # Route management
│   │   └── dashboard/
│   │       ├── Overview.tsx      # Stats and analytics
│   │       ├── SecurityFeed.tsx  # Security audit feed
│   │       ├── UserManagement.tsx
│   │       ├── RolesPermissions.tsx
│   │       └── ApiKeys.tsx
│   ├── context/
│   │   └── AuthContext.tsx       # Authentication state
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   └── useAuthContext.ts
│   ├── types/
│   │   └── index.ts
│   ├── utils/
│   │   ├── api.ts                # Backend API service
│   │   └── siwe.ts               # SIWE utilities
│   ├── styles/
│   │   ├── login.css
│   │   ├── dashboard-layout.css
│   │   ├── sidebar.css
│   │   ├── overview.css
│   │   ├── security-feed.css
│   │   ├── user-management.css
│   │   ├── api-keys.css
│   │   └── roles-permissions.css
│   ├── App.tsx
│   ├── main.tsx
│   ├── index.css
│   └── vite-env.d.ts
├── public/
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Getting Started

### Prerequisites

- Node.js 18+
- MetaMask or compatible Web3 wallet
- Backend running on `http://localhost:3000`

### Installation

```bash
cd apps/frontend
pnpm install
```

### Development

```bash
pnpm run dev
```

The app will be available at `http://localhost:5173` with API requests proxied to `http://localhost:3000`.

### Build

```bash
pnpm run build
```

Outputs optimized build to `dist/` directory.

## Authentication Flow

1. **Wallet Connection**: User clicks "Connect Wallet" → MetaMask opens
2. **Get Nonce**: Frontend requests a nonce from `/api/auth/nonce`
3. **Sign Message**: Frontend creates SIWE message and requests signature
4. **Verify**: Frontend sends signed message to `/api/auth/verify`
5. **JWT Token**: Backend returns JWT token stored in sessionStorage
6. **Route**: User redirected based on role (admin → dashboard, user → home)

## API Integration

The frontend communicates with the backend at `http://localhost:3000`.

### Key Endpoints

- `GET /api/auth/nonce` - Get nonce for SIWE message
- `POST /api/auth/verify` - Verify SIWE signature and get JWT
- `GET /api/admin/security-events` - Fetch security event feed (admin only)
- `GET /api/admin/users` - Fetch user list (admin only)
- `PUT /api/admin/users/:id/role` - Update user role (admin only)

## Authentication State Management

Uses React Context (`AuthContext`) for global authentication state:

```typescript
const { user, loading, login, logout, isAuthenticated, isAdmin } = useAuthContext()
```

- `user`: Current authenticated user or null
- `loading`: Initial auth check in progress
- `login`: Set user and token after authentication
- `logout`: Clear user and token
- `isAuthenticated`: Boolean check for auth status
- `isAdmin`: Boolean check for admin role

## Token Storage

JWT tokens are stored in `sessionStorage` for better security:

- Cleared on browser close
- Automatically included in API headers via `apiService.getAuthHeader()`

## Environment Variables

Create a `.env.local` file in the frontend directory:

```
VITE_API_URL=http://localhost:3000
```

## Security Considerations

- SIWE messages include wallet address, nonce, and chain ID
- Nonce expires after 5 minutes on backend
- JWT tokens expire after 24 hours
- SessionStorage clears on browser close
- All sensitive operations require valid JWT
- Admin operations protected by role check on backend

## Development Tips

- Use browser DevTools Console for debug logs
- Network tab to inspect API calls
- MetaMask extension for wallet simulation
- Check backend logs for authentication flow debugging

## Troubleshooting

### "Please install MetaMask"
- Install MetaMask extension or use another EIP-1193 compatible wallet

### Nonce Expired Error
- Click "Connect Wallet" again to get a new nonce
- Ensure backend is running and accessible

### API Errors
- Check backend is running on port 3000
- Verify CORS_ALLOWED_ORIGINS includes frontend URL
- Check JWT_SECRET matches between backend and frontend

## License

MIT
