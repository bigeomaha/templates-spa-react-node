---
name: Project setup
description: "Initializes a new project. Asks configuration questions and writes project.config.json. Run once per project."
mode: agent
agent: orchestrator
tools: ['create/file', 'edit/file', 'terminal/run']
---

Initialize this project from the template.
Ask questions ONE AT A TIME. Wait for each answer. No assumptions.

## Questions (in order)
1. "What is your project name?"
2. "One sentence description?"
3. "Database? (postgresql / mysql / sqlite / none)"
4. "ORM? (prisma / drizzle / kysely / raw / none)" — skip if no DB
5. "Auth package? (nextauth / lucia / clerk / custom / none)"
6. "Auth providers? (email+password / google / github / other)" — skip if no auth
7. "Testing enabled? (yes / no)"
8. "Test runner? (vitest / jest)" — skip if no testing
9. "E2E? (playwright / cypress / none)" — skip if no testing
10. "Deployment target? (vercel / docker / railway / self-hosted)"
11. "CI/CD? (github-actions / gitlab-ci / none)"
12. "Extra features? (uploads / email / payments / background-jobs / realtime / none)"

## After all answers
1. Write .github/project.config.json (project.initialized = true)
2. Update .github/copilot-instructions.md [PROJECT-SPECIFIC] section
3. Update .github/ARCHITECTURE.md stack section
4. Update docker-compose.yml with required services
5. Update .env.example with required vars
6. Install packages: npm install --prefix frontend/backend [packages]
7. Generate starter files based on answers (schema.prisma, auth.ts, db/index.ts)
8. Create features/project-setup.feature.plan documenting all decisions

## Report
"Project initialized.
 Stack: [framework] + [orm] + [auth]
 Testing: [status] using [runner]
 Next: /new-feature to plan your first feature"
