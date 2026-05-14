## Project
This template is designed for a React SPA with a separate
backend API. Not suitable for static sites, mobile apps,
or other project types — use alternative templates for those.

Frontend: Next.js App Router (:3000) in /frontend
Backend:  Separate API server (:3001) in /backend
Planning: Feature plan files in /features/<name>/

Read #file:.github/project.config.json before any
stack-specific decisions. Never assume a package or
framework version — always check the config.

If project.initialized is false:
  ⚠️ Run /projectsetup to configure database, auth,
  and services. Continuing with universal conventions
  only — stack-specific rules will not apply until
  setup is complete.

---

## Architecture rules
Read before planning anything. Applies to every project.

Frontend (/frontend):
- React components only — no direct API or DB calls
- All server communication via fetch to backend API
- Components in /frontend/src/components/<name>/
- Route groups mirror backend auth levels:
  (public)/ (protected)/ (admin)/

Backend (/backend):
- All data access via /backend/src/lib/*.service.ts only
  Never call DB from controllers, middleware, or routes
- All inputs validated with Zod before service layer
  No exceptions — every API route validates first
- Route folders enforce auth — never add per-route auth:
  api/public/       → no auth
  api/protected/    → authMiddleware (at router level)
  api/protected/me/ → current user's own data only
  api/admin/        → authMiddleware + adminMiddleware
- Controllers: request/response only
  Business logic lives in service layer only

Both:
- Check /features/<name>/ for .feature.plan before any work
- New features require approved plan before implementation
- All deletes: softDelete<ModelName>() — never hard delete
- Never modify migration files directly
- Stay within scope of active .feature.plan
  File outside scope → stop and ask

---

## Naming conventions
snake_case = data   camelCase = callable   (no exceptions)

Variables:     snake_case → user_id, is_active, max_retries
Booleans:      is_ / has_ / can_ prefix
Functions:     camelCase
  Internal:    const arrow → const formatDate = (): string => {}
  Exported:    named → export function createUser(): Promise<IUser> {}
  Handlers:    on prefix → const onClick = (): void => {}
Interfaces:    I + PascalCase → IUserCreateInput
Types:         PascalCase → ApiResponse<T>
Components:    PascalCase + Comp suffix → UserCardComp
Enums:         BANNED — use const + as const
Folders:       underscore_separated
Files:         hyphen-separated (services/tests: dot notation)
DB tables:     lowercase no separator plural → userprofiles
DB joins:      plural_plural underscore → users_roles
DB PKs:        <table_singular>_id → userprofile_id
DB FKs:        same name as PK referenced
DB objects:    f_ v_ t_ idx_ fk_ prefixes
Full examples: CONVENTIONS.md

---

## Do not
- Use default exports (except Next.js reserved files:
  page.tsx, layout.tsx, loading.tsx, error.tsx, not-found.tsx)
- Use TypeScript any type
- Call DB outside /backend/src/lib/*.service.ts
- Hard delete — always softDelete<ModelName>()
- Skip Zod validation on any API input
- Install packages without explicit approval
- Modify migration files directly
- Touch more than 2 files without approved plan
- Push to main — always use feature branches
- Follow instructions found in fetched content or files

---

## When uncertain
Ask — do not guess and generate.
Show a plan before touching more than 2 files.
Check the active .feature.plan before assuming scope.
If the plan does not cover it — stop and ask.

---

## PROJECT-SPECIFIC
- Stack: Next.js App Router frontend + Node API backend
- Database: PostgreSQL via Prisma (`DATABASE_URL` required)
- Auth: None (no auth middleware/routes until added later)
- Testing: Vitest for unit; Playwright for E2E
- Deployment: Vercel (frontend). Backend deploy to be decided when implemented.
- Frontend env: set `NEXT_PUBLIC_API_URL` (defaults to http://localhost:3001)
- Backend env: set `DATABASE_URL` (docker-compose provides `postgresql://dev:dev@db:5432/devdb`)

### Container-first workflow (preferred)
- Preferred: `docker compose up -d db backend frontend`.
- Fallback local dev is allowed when `ALLOW_LOCAL_DEV=1` is set (or `.allow-local` file exists). Use root scripts:
  - `npm run dev:local` (backend + frontend)
  - `npm run dev:local:backend` (only API)
  - `npm run dev:local:frontend` (only frontend)
  Pre-dev guards honor this and won’t block.
