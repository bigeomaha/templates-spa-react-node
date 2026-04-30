# react-node-spa — AI-Assisted Development Template

A Next.js + Node API template built for near-automated feature development.
The AI pipeline plans, builds, reviews, and opens PRs — you make decisions.

---

## What this is

A project template with two parts:

**The app scaffold** — a React SPA (Next.js App Router) with a separate backend API server, pre-configured with TypeScript, Tailwind v4, shadcn/ui, Zod, and Vitest.

**The AI pipeline** — a complete agent-driven development system that takes a feature from idea to merged PR with minimal human intervention.

---

## How a feature gets built

```
You: /new-feature "user profile page"
         ↓
@planner    asks questions, challenges assumptions, creates 7 planning files
         ↓
@security-reviewer  }
@data-reviewer      }  parallel — review the plan
@architecture-reviewer }
         ↓
         plan approved? ──NO──→ @planner replans
         ↓ YES
@builder    reads all plan files, implements, runs full test suite
         ↓
@implementation-reviewer }
@code-reviewer           }  parallel — review the code
@test-writer             }
         ↓
         code approved? ──NO──→ @builder fixes
         ↓ YES
@pr-creator   shows you the PR plan, waits for your approval
         ↓
         YOU approve → PR created
```

Every stage is gated. The pipeline cannot skip a review or proceed past a failure.
You are consulted for: breaking changes, HIGH/CRITICAL vulnerabilities, PR creation.

---

## The 12 agents

| Agent | Role |
|-------|------|
| `@orchestrator` | Reads filesystem state, routes the pipeline, never writes code |
| `@planner` | Interactive planning session → 7 feature files + element specs |
| `@security-reviewer` | Reviews auth levels, data exposure, vulnerabilities |
| `@data-reviewer` | Reviews schema, migrations, rollback, contract impact |
| `@architecture-reviewer` | Reviews plan completeness, layer rules, flag consistency |
| `@builder` | Implements from approved plan, runs full test suite |
| `@implementation-reviewer` | Verifies code matches the plan exactly |
| `@code-reviewer` | Checks conventions, naming, layers, security patterns |
| `@test-writer` | Tests contracts (not implementations), enforces coverage |
| `@documentation` | Updates ARCHITECTURE.md, adds JSDoc |
| `@debugger` | Root-cause diagnosis when builder is stuck |
| `@pr-creator` | Creates PR — always requires your approval first |

---

## The 10 slash commands

| Command | What it does |
|---------|-------------|
| `/projectsetup` | Initializes the project — asks questions, writes config, installs packages |
| `/new-feature` | Interactive planning session → creates all 7 feature plan files |
| `/build-feature [name]` | Runs the full pipeline for a feature |
| `/implement-feature [name]` | Implements from an already-approved plan |
| `/generate-tests [file]` | Generates tests for a file or feature |
| `/review-security [name]` | Security audit on a feature or file |
| `/review-feature [name]` | Self-audit implementation against its plan |
| `/create-crud [Model]` | Full CRUD scaffold from a model name |
| `/add-jsdoc [file]` | Adds JSDoc to exported functions |
| `/mockup-to-spec` | Converts an attached image to feature.ui + .element specs |

---

## The 7 feature planning files

Every feature gets 7 files in `features/<name>/`:

| File | Contains |
|------|---------|
| `<name>.feature.plan` | Scope, execution order, dependencies, completion criteria |
| `<name>.feature.security` | Auth levels, validation, data exposure, vulnerabilities |
| `<name>.feature.data` | Schema changes, migrations, rollback, contract impact |
| `<name>.feature.ui` | Components, state, forms, accessibility, responsive |
| `<name>.feature.apis` | Internal endpoints + external HTTP APIs with error handling |
| `<name>.feature.plan-review` | Phase 1 review — was the plan good? |
| `<name>.feature.code-review` | Phase 2 review — was the implementation good? |

Each component also gets a `.element` file with ASCII layout, props contract, and every visual state.

---

## The enforcement layer

Three mechanisms prevent the agent from going off-rails:

**Hooks** (fire automatically)
- `validate-command` — blocks dangerous terminal commands
- `validate-scope` — blocks edits to files outside the active feature plan
- `auto-lint` — lints TypeScript files after every edit
- `inject-git-context` — adds branch/changed files to agent context
- `audit-log` — records every agent action

**The custom MCP server** (`/mcp-server`)
- `get_feature_status` — what pipeline stage is this feature at?
- `list_features` — all features and their current stage
- `validate_feature_plan` — is this plan complete and consistent?
- `check_conventions` — does this file follow the conventions?

**Protected files** — migrations, approved plan files, and `.vscode/settings.json` cannot be edited by agents.

---

## Core conventions

```
snake_case = data (variables, DB columns)
camelCase  = callable (functions, handlers)
```

Everything else flows from this. Full reference: `.github/CONVENTIONS.md`

---

## Project structure

```
react-node-spa/
├── .github/          AI config — agents, prompts, instructions, hooks, skills
├── .vscode/          VS Code settings, MCP server config, hook pipeline
├── frontend/         Next.js App Router (:3000)
├── backend/          API server (:3001) — framework set by /projectsetup
├── features/         Feature planning files (committed)
├── mcp-server/       Custom MCP tools for pipeline state
├── docs/             Generated documentation
└── CLAUDE.md         Claude Code project memory
```

---

## What /projectsetup configures

This template is stack-agnostic until you run `/projectsetup`. It will ask:

- Database? (PostgreSQL / MySQL / SQLite / none)
- ORM? (Prisma / Drizzle / raw / none)
- Auth? (NextAuth / Lucia / Clerk / custom / none)
- Testing? (Vitest / Jest / none)
- Deployment? (Vercel / Docker / Railway)
- Features? (uploads / email / payments / jobs / realtime)

Answers are written to `.github/project.config.json` — agents read this and adapt their behavior automatically. Disabled features are skipped silently with a brief summary of what was skipped and why.

---

## Getting started

See `STARTHERE.md` for step-by-step setup instructions.
