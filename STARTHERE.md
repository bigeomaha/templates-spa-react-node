# Start Here

> **New to this template?** Open the interactive guide first — it covers every concept, agent, and command in detail.
>
> 📖 **[Open the VS Code AI Guide](./tutorial/vscode-ai-guide.html)** — open this file in your browser.
>
> The guide covers:
> - Modules 1–7: VS Code AI foundations, instruction files, agent modes, security, MCP, custom agents, automation
> - Template walkthrough: every file explained with what it is, why it helps, and how it fits the pipeline
> - Full pipeline diagram showing the planner → review → build → PR flow
> - Reference: patterns, FAQ, VS Code in browser via Docker

---

Everything you need to go from this template to a running project with your first feature built.

---

## Step 1 — Prerequisites

You need these installed:
- Node.js 20+
- Docker Desktop (running)
- VS Code with GitHub Copilot extension
- Git

---

## Step 2 — Open in VS Code

```bash
cd /path/to/your/project
code .
```

When VS Code opens it will prompt you to install recommended extensions.
Install all of them — especially **GitHub Copilot** and **GitHub Copilot Chat**.

---

## Step 3 — Run /projectsetup

Open the Copilot Chat panel (`Cmd+Shift+I` on Mac) and type:

```
/projectsetup
```

The planner agent will ask you questions **one at a time**:

| Question | What it affects |
|----------|----------------|
| Project name + description | copilot-instructions.md, README |
| Database type | docker-compose, .env.example, schema.prisma |
| ORM choice | which DB client is used in services |
| Auth package | auth middleware, session handling |
| Auth providers | login methods available |
| Testing enabled | whether @test-writer runs in the pipeline |
| Deployment target | Dockerfile output, CI configuration |
| Features needed | which optional services are configured |

**Answer honestly** — you can always add features later via `/new-feature`.
Agents read `.github/project.config.json` and adapt. Disabled features are skipped silently.

### What /projectsetup creates
After all questions are answered it will:
- Write `.github/project.config.json` (the source of truth)
- Update `copilot-instructions.md` with your stack
- Update `ARCHITECTURE.md` with your request flow
- Update `docker-compose.yml` with your services
- Update `.env.example` with all required variables
- Install npm packages in `frontend/`, `backend/`, `mcp-server/`
- Generate starter config files (schema.prisma, auth.ts, db/index.ts)
- Create `features/project-setup.feature.plan` documenting all decisions

---

## Step 4 — Configure your environment

```bash
cp .env.example .env.local
```

Open `.env.local` and fill in real values. At minimum:
- `DATABASE_URL` — your local Postgres connection string
- `NEXTAUTH_SECRET` — generate with: `openssl rand -base64 32`

---

## Step 5 — Start the dev stack

```bash
make dev
```

This starts:
- Frontend at `http://localhost:3000`
- Backend at `http://localhost:3001`
- PostgreSQL at `localhost:5432`

Check everything is running:
```bash
curl http://localhost:3001/health/api/check
```

---

## Step 6 — Plan your first feature

In Copilot Chat:
```
/new-feature
```

The `@planner` agent will **not** just transcribe your requirements.
It will ask hard questions, challenge assumptions, and surface things you haven't considered.

Expect to be asked about:
- Exactly who can access this feature (auth level)
- What happens if the operation fails halfway
- What happens to child records on delete
- What the loading, error, and empty states look like
- Whether you need pagination, confirmation dialogs, audit trail

When you confirm the planning summary, it creates all 7 feature files in `features/<name>/`.
It then self-reviews the files for consistency before handing off.

---

## Step 7 — Build the feature

```
/build-feature <name>
```

The orchestrator takes over:

```
Phase 1: three reviewers check your plan in parallel
         → security, data, architecture
         → any CRITICAL blocker → back to planner

Phase 2: builder implements from the approved plan
         → runs typecheck + lint + unit + integration + full suite

Phase 3: three reviewers check the code in parallel
         → implementation match, conventions, test coverage
         → any CRITICAL blocker → back to builder

Phase 4: PR creator shows you the plan
         → waits for your approval before creating the PR
```

---

## Common commands

```bash
make dev              # start all services
make check            # typecheck + lint both apps
make test             # run all tests
make ci               # run full CI pipeline locally (Docker)
make review           # run AI convention check on changed files
make db-migrate       # create a new migration
make db-studio        # open Prisma Studio (visual DB browser)
```

---

## If something goes wrong

**Pipeline is stuck after 3 cycles**
The orchestrator will stop and explain what failed. Read the `.feature.plan-review`
or `.feature.code-review` file for the full blocker list. Fix the underlying issue
and run `/build-feature <name>` again.

**Breaking change detected**
The pipeline pauses and asks for your explicit approval. You decide whether to:
1. Update all callers in this feature's scope
2. Create a separate refactor feature plan
3. Accept the risk with a written justification

**HIGH or CRITICAL vulnerability found**
The pipeline stops. You decide whether to find an alternative package,
accept the risk, or wait for a patch.

**Tests are failing outside your feature scope**
Your change broke something else. The builder will flag this as a CRITICAL blocker.
Fix the regression before the pipeline can proceed — `npm run test` must pass fully.

---

## Understanding the file structure

```
.github/
├── copilot-instructions.md   Rules the AI follows on every request
├── ARCHITECTURE.md           How the project is structured (agents read this first)
├── CONVENTIONS.md            Code patterns with examples (agents read on demand)
├── project.config.json       Your stack choices — agents adapt to this
├── agents/                   The 12 pipeline agents
├── prompts/                  The 10 slash commands
├── instructions/             Scoped rules that load per file type
├── hooks/                    Enforcement — runs before/after every agent action
└── skills/                   Validation tools agents can invoke

features/
└── <name>/
    ├── <name>.feature.plan           what we're building
    ├── <name>.feature.security       security decisions
    ├── <name>.feature.data           database decisions
    ├── <name>.feature.ui             frontend decisions
    ├── <name>.feature.apis           API contracts
    ├── <name>.feature.plan-review    phase 1 review result
    ├── <name>.feature.code-review    phase 2 review result
    └── elements/
        └── <comp>-comp.element       visual spec per component

tutorial/
└── vscode-ai-guide.html      Interactive guide — open in browser
```

---

## Key things to know

**The planner is not a yes-machine.**
It will push back on incomplete requirements. That friction is intentional — it catches problems before implementation.

**feature.plan is the contract.**
The builder can only touch files listed in the scope. The reviewer checks every item in completion criteria. Nothing slips through unchecked.

**The test writer tests contracts, not implementations.**
It reads your interfaces and plan files before reading your code. If all tests pass on the first run, it adds harder cases — suspiciously high coverage means weak tests.

**Agents never push to main.**
Pre-push hook blocks it. PR creator requires your approval. You are always the last gate.

**The pipeline resumes from where it left off.**
If it breaks mid-run, just run `/build-feature <name>` again. The orchestrator reads the filesystem to determine the current stage and picks up from there.
