# Architecture

## What this is
A React SPA (Next.js App Router) with a separate backend API.
Two independent applications in one repository.

Frontend  /frontend   Next.js App Router   :3000
Backend   /backend    API server            :3001
Planning  /features   Feature plan files
Docs      /docs       Generated documentation

---

## Request flow

Browser
  → Next.js frontend (/frontend)
    → React components fetch backend API
    → /api/public/*      (no auth)
    → /api/protected/*   (valid session required)
    → /api/protected/me/ (current user's own data)
    → /api/admin/*       (admin role required)

Backend (/backend)
  → Router (public | protected | admin)
    → Middleware (auth | admin)
      → Controller (validates with Zod)
        → Service (/backend/src/lib/*.service.ts)
          → DB client (/backend/src/lib/db/index.ts)
            → Database

## Strict layer rules
Frontend       → React only, fetch to API, no DB access
Controllers    → request/response only, no business logic
Services       → all business logic and data access
DB client      → only imported from /backend/src/lib/db/index.ts

---

## Directory map

/frontend/src/
  app/
    (public)/          → pages: no auth required
    (protected)/       → pages: valid session (guard in layout.tsx)
    (admin)/           → pages: admin role (guard in layout.tsx)
    layout.tsx         → root layout
    page.tsx           → root → redirects based on auth state
    globals.css        → Tailwind v4 design tokens
  components/<name>/
    <name>-comp.tsx    → component (Comp suffix always)
    <name>.test.tsx    → colocated test
  hooks/               → React hooks (use-<name>.ts)
  lib/utils.ts         → cn() and client utilities
  schemas/             → frontend Zod schemas
  types/index.ts       → frontend TypeScript types

/backend/src/
  api/
    public/            → no auth
      auth/            → login, register, forgot-password
      health/<svc>/    → /health/<service>/check
    protected/         → authMiddleware at router
      me/              → current user's own data
      <resource>/      → shared protected resources
    admin/             → authMiddleware + adminMiddleware
      <resource>/      → admin-only operations
  lib/
    <resource>.service.ts  → ALL data access here
    db/index.ts            → DB client singleton (only ORM import)
  middleware/
    auth.middleware.ts
    admin.middleware.ts
    error.middleware.ts
  schemas/<resource>.schema.ts  → Zod schemas
  types/index.ts
  index.ts             → server entry, router mounting

/backend/prisma/       → backend owns the DB
  schema.prisma        → models and conventions
  migrations/          → never edit directly
  seed.ts

/features/<name>/
  <name>.feature.plan
  <name>.feature.security
  <name>.feature.data
  <name>.feature.ui
  <name>.feature.apis
  <name>.feature.plan-review   (created by orchestrator)
  <name>.feature.code-review   (created by orchestrator)
  elements/
    <name>-comp.element

/.github/
  project.config.json  → source of truth for stack choices
  agents/              → pipeline agent definitions
  prompts/             → slash command library
  instructions/        → scoped instruction files
  hooks/               → agent lifecycle enforcement

---

## Invariants — never violate

1. Frontend never imports from /backend/ — HTTP only
2. Controllers never import from /backend/src/lib/db/
3. Every API route validates with Zod before calling service
4. Every model has: <pk>_id, created_at, updated_at, deleted_at
5. All deletes set deleted_at — never remove the row
6. Auth enforced by folder, not per-route config
7. Feature work requires approved .feature.plan first

---

## Current features
[Agent: update this section as features are implemented]
[Format: Feature name — description — key files]

Not initialized — run /projectsetup then /new-feature to start.

---

## Configuration
Full config: .github/project.config.json
Key values: database.orm, auth.package, testing.enabled,
            testing.runner, deployment.target
