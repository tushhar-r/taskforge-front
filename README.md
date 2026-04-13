# ⚡ Taskforge — Frontend

Production-grade React + TypeScript frontend for Taskforge, a precision task management application for engineering teams.

---

## Tech Stack

| Layer         | Technology                          |
|---------------|-------------------------------------|
| Framework     | React 18 + TypeScript               |
| Bundler       | Vite 5                              |
| Routing       | React Router v6                     |
| Styling       | Tailwind CSS 3                      |
| HTTP Client   | Native Fetch API (no Axios)         |
| State         | Context API + useReducer            |
| Fonts         | Syne (display) + DM Sans (body)     |

---

## Project Structure

```
src/
├── app/
│   ├── App.tsx               # Root router with lazy-loaded pages
│   └── ProtectedRoute.tsx    # Auth guard for public/private routes
│
├── components/
│   ├── ui/                   # Reusable design-system components
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Textarea.tsx
│   │   ├── Select.tsx
│   │   ├── Modal.tsx
│   │   ├── Loader.tsx
│   │   ├── EmptyState.tsx
│   │   ├── Badge.tsx
│   │   ├── ErrorMessage.tsx
│   │   └── index.ts
│   └── layout/
│       ├── AuthLayout.tsx    # Split-panel auth layout
│       ├── DashboardLayout.tsx
│       └── Sidebar.tsx
│
├── context/
│   └── AuthContext.tsx       # Auth state + useAuth() hook
│
├── features/
│   ├── auth/
│   │   └── components/
│   │       ├── LoginForm.tsx
│   │       └── RegisterForm.tsx
│   └── tasks/
│       ├── components/
│       │   ├── TaskCard.tsx
│       │   ├── TaskList.tsx
│       │   ├── TaskFiltersBar.tsx
│       │   ├── TaskFormModal.tsx
│       │   ├── DeleteConfirmModal.tsx
│       │   └── StatsBar.tsx
│       └── hooks/
│           └── useTasks.ts   # All task state + CRUD operations
│
├── hooks/
│   └── useForm.ts            # Generic form state + validation
│
├── pages/
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   ├── DashboardPage.tsx
│   ├── TasksPage.tsx
│   └── NotFoundPage.tsx
│
├── services/
│   ├── apiClient.ts          # Centralized fetch wrapper
│   ├── authService.ts        # Auth API calls
│   └── taskService.ts        # Task API calls
│
├── constants/
│   └── index.ts              # Endpoints, routes, label maps
│
├── types/
│   └── index.ts              # All TypeScript interfaces
│
├── utils/
│   └── index.ts              # Formatters, validators, classNames
│
└── styles/
    └── globals.css           # Tailwind + custom base styles
```

---

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
VITE_API_BASE_URL=http://localhost:4000
VITE_APP_NAME=Taskforge
VITE_TOKEN_KEY=taskforge_token
VITE_USER_KEY=taskforge_user
```

### 3. Start development server

```bash
npm run dev
```

### 4. Build for production

```bash
npm run build
```

---

## Architecture Decisions

### API Layer
All HTTP calls go through `apiClient.ts` — never `fetch()` directly in components.

```
Component → Feature Hook → Service → apiClient → Backend
```

- `apiClient.ts` handles: base URL, auth headers, error parsing, 401 auto-logout
- `authService.ts` / `taskService.ts` call `apiClient` with typed payloads
- `useTasks.ts` orchestrates task state via `useReducer`

### Authentication
- JWT stored in `localStorage`
- On app load, `AuthContext` reads token + validates with `/api/auth/me`
- On 401 response, `apiClient` clears storage and redirects to `/login`
- `ProtectedRoute` handles public/private routing at the router level

### State Management
- `AuthContext` manages global user/auth state with `useReducer`
- Task state lives in `useTasks` hook — co-located with the feature
- No external state library needed for this scope

### Code Splitting
All pages are `lazy()`-loaded with `React.Suspense`, reducing initial bundle size.

---

## Key Files Reference

| File | Purpose |
|------|---------|
| `services/apiClient.ts` | Fetch wrapper, auth headers, error handling, 401 logout |
| `services/authService.ts` | Login, register, getMe, logout |
| `services/taskService.ts` | CRUD + filter query building |
| `context/AuthContext.tsx` | Global auth state, persistence, `useAuth()` hook |
| `app/ProtectedRoute.tsx` | Route guard for auth/unauth flows |
| `features/tasks/hooks/useTasks.ts` | Task state machine with `useReducer` |
| `hooks/useForm.ts` | Reusable form state + field-level validation |
| `constants/index.ts` | All API endpoints, routes, label maps |
| `types/index.ts` | Full TypeScript type definitions |

---

## Environment Variables

| Variable | Description |
|----------|-------------|
| `VITE_API_BASE_URL` | Backend base URL (e.g. `http://api.taskforge.io`) |
| `VITE_APP_NAME` | App display name |
| `VITE_TOKEN_KEY` | localStorage key for JWT |
| `VITE_USER_KEY` | localStorage key for user object |

---

## Scripts

```bash
npm run dev         # Start dev server on :5173
npm run build       # TypeScript check + Vite build
npm run preview     # Preview production build
npm run lint        # ESLint
npm run type-check  # tsc --noEmit only
```
