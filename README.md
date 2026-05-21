# Swimming Academy Pro — v2.0

Production-ready management system for swimming academies.

## Tech Stack

| Layer       | Technology                          |
|-------------|-------------------------------------|
| Framework   | React 18 + TypeScript               |
| Build       | Vite 5                              |
| Styling     | Tailwind CSS v3 (RTL, custom theme) |
| Backend     | Supabase (Postgres + Auth + RLS)    |
| State       | Zustand (global) + TanStack Query (server) |
| Routing     | React Router v6                     |
| Forms       | react-hook-form + Zod               |

## Project Structure

```
src/
├── components/
│   ├── ui/          # Reusable base components (Button, Input, Card, Modal…)
│   └── layout/      # AppShell, Sidebar
├── features/
│   ├── auth/        # AuthGuard, LoginForm
│   ├── players/     # PlayerCard, PlayerForm
│   └── attendance/  # AttendanceGrid, AttendanceRow
├── pages/           # Route-level page components
├── services/        # API layer (auth.service, players.service, attendance.service)
├── hooks/           # Custom hooks (useAuth, useRole, usePlayers, useAttendance)
├── lib/             # External lib configs (supabase.ts, queryClient.ts)
├── store/           # Zustand stores (authStore, uiStore)
├── types/           # TypeScript interfaces + Zod schemas
└── utils/           # Pure utility functions (date, format, cn)
```

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
# Fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
```

### 3. Set up Supabase

1. Create a new project on [supabase.com](https://supabase.com)
2. Run the migration:

```bash
# Using Supabase CLI
supabase db push

# Or paste supabase/migrations/001_initial_schema.sql into the SQL editor
```

### 4. Start development server

```bash
npm run dev
```

## Architecture Decisions

### Feature-based structure
Each feature (auth, players, attendance) contains its own components, keeping related code together while shared code lives in `/components/ui` and `/components/layout`.

### Services as API layer
All Supabase calls are encapsulated in service files (`/services/*`). Hooks consume services via TanStack Query, giving us caching, loading states, and error handling for free.

### Row Level Security
Every table has RLS enabled. The `get_my_facility_id()` and `get_my_role()` functions are the source of truth for authorization — nothing is enforced only on the frontend.

### Typed throughout
`database.types.ts` mirrors the exact Supabase schema, ensuring TypeScript catches mismatches between frontend and database. Run `npx supabase gen types typescript` to regenerate.

## Implemented

- [x] Auth (Supabase email/password)
- [x] Role-based access control (admin, manager, coach, parent)
- [x] Players CRUD
- [x] Attendance marking with realtime
- [x] Row Level Security on all tables
- [x] Full TypeScript types
- [x] Reusable component library

## Roadmap

- [ ] Evaluations & skills
- [ ] Subscriptions & billing
- [ ] Check-in / Check-out
- [ ] Reports
- [ ] Parent portal
- [ ] Notifications
- [ ] File upload (player photos)
