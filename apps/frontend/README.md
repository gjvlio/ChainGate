# ChainGate 🔗

> **A unified monorepo for the ChainGate platform.**

![Project Status](https://img.shields.io/badge/status-active-success)
![License](https://img.shields.io/badge/license-MIT-blue)

---

## 📖 About the Project

**ChainGate** is a **decentralized Web3 platform** focused on secure blockchain interactions, wallet-based authentication, and scalable on-chain/off-chain integrations.

This repository is a **monorepo** managed with a workspace-based tool (e.g., **Turborepo / Nx**). It contains frontend and backend applications, plus shared packages to enforce consistency and reduce duplication across the stack.

---

## 📂 Repository Structure

The project is organized to clearly separate concerns while still enabling shared code:

```text
chaingate/
├── apps/
│   ├── backend/        # Server-side API (Node.js / Express / NestJS)
│   └── frontend/       # Client-side UI (Next.js / React)
├── packages/           # Shared libraries used by all apps
│   ├── config/         # Shared ESLint, TSConfig, Prettier configs
│   └── shared-types/   # Shared TypeScript interfaces and DTOs
├── docs/               # Architecture docs and diagrams
├── package.json        # Root dependency management
└── README.md           # Project overview
```

---

## 🛠 Tech Stack

### Frontend

* Framework: Next.js / React
* State Management: Zustand / Redux
* Styling: Tailwind CSS

### Backend

* Runtime / Framework: Node.js (Express or NestJS)
* Database: PostgreSQL / MongoDB
* ORM: Prisma / TypeORM

### DevOps & Tooling

* Monorepo Manager: Turborepo / Nx
* Package Manager: pnpm (recommended)
* Linting & Formatting: ESLint + Prettier

---

## 🚀 Getting Started

### Prerequisites

* Node.js **v18+**
* pnpm or yarn (workspace support required)
* Docker (only if running the database locally)

---

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/your-org/chaingate.git
cd chaingate
```

**2. Install dependencies (root)**

This installs dependencies for all apps and packages.

```bash
# Using pnpm (recommended)
pnpm install

# Or npm
npm install
```

**3. Environment setup**

Duplicate the example environment files:

```bash
cp apps/backend/.env.example apps/backend/.env
cp apps/frontend/.env.example apps/frontend/.env
```

---

## 💻 Development Workflow

We use unified root commands for consistency.

| Command         | Description                            |
| --------------- | -------------------------------------- |
| `npm run dev`   | Starts frontend and backend together   |
| `npm run build` | Builds all apps and shared packages    |
| `npm run lint`  | Runs ESLint across the entire monorepo |
| `npm run test`  | Runs unit tests for all projects       |

**Tip:** You can work on a single app if needed:

```bash
cd apps/frontend
npm run dev
```

---

## 🛡️ Standards & Proper Things To Do

These rules are not optional.

---

### 1. Branching Strategy

We follow a **feature-branch workflow**:

* `main` → Production-ready (protected)
* `develop` → Integration branch
* `feat/feature-name` → New features
* `fix/bug-name` → Bug fixes

❌ **Never push directly to `main`.** Always open a Pull Request.

---

### 2. Commit Convention

We use **Conventional Commits**.

Allowed types:

* `feat` – New feature
* `fix` – Bug fix
* `docs` – Documentation only
* `style` – Formatting only (no logic changes)
* `refactor` – Code refactoring
* `chore` – Tooling or config updates

**Example:**

```bash
git commit -m "feat(backend): add user authentication endpoint"
```

---

### 3. Dependency Management

* **Root `package.json`**: tooling only (turbo, husky, prettier)
* **App-level `package.json`**: app-specific dependencies

Do not leak frontend dependencies into backend packages (or vice versa).

---

### 4. Code Quality

* Run `npm run lint` before pushing
* Prettier is mandatory (enable *Format on Save*)
* Avoid circular dependencies between packages

---

## 🤝 Contributing

1. Pick a task from Issues or the Kanban board
2. Create a feature branch

   ```bash
   git checkout -b feat/amazing-feature
   ```
3. Commit following the conventions
4. Push your branch

   ```bash
   git push origin feat/amazing-feature
   ```
5. Open a Pull Request targeting `develop`

---

If something here blocks development, fix the documentation first—then write code.
