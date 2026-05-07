# react-node-spa

A React SPA (Next.js App Router) + Node API template with a fully automated AI-assisted development pipeline.

## Stack
- **Frontend:** Next.js 14 App Router (`:3000`)
- **Backend:** API server (`:3001`) — framework set by `/projectsetup`
- **Styling:** Tailwind CSS v4 + shadcn/ui
- **Database:** configured by `/projectsetup`
- **Testing:** Vitest + React Testing Library

## Getting started

### 1. Initialize the project
```bash
make setup
```
Then open VS Code and run `/projectsetup` in the Copilot chat.

### 2. Start development
```bash
make dev
```

### 3. Plan your first feature
In VS Code Copilot chat:
```
/new-feature
```

## Commands

| Command | Description |
|---------|-------------|
| `make dev` | Start frontend + backend + database |
| `make check` | Typecheck + lint both apps |
| `make test` | Run all tests |
| `make ci` | Run full CI pipeline locally |
| `make db-migrate` | Create a new migration |
| `make review` | Run AI convention review |

## Project structure

```
react-node-spa/
├── .github/           # AI config — agents, prompts, instructions, hooks
├── .vscode/           # VS Code settings and MCP config
├── frontend/          # Next.js SPA (:3000)
├── backend/           # API server (:3001)
├── features/          # Feature planning files
├── mcp-server/        # Custom MCP server (project tools)
├── docs/              # Generated documentation
└── Makefile
```

## AI pipeline

```
/new-feature → plan → phase 1 review → build → phase 2 review → PR
```

See `.github/ARCHITECTURE.md` for the full pipeline documentation.

## Conventions

All conventions are documented in `.github/CONVENTIONS.md`.
Core rule: **snake_case = data, camelCase = callable**.
# templates-spa-react-node
