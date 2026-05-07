#!/bin/bash
# Run this once to initialize the git repository
# From the project root: bash scripts/git-init.sh

set -e

echo "Initializing git repository..."

git init
git checkout -b main 2>/dev/null || git branch -m main

git add .

git commit -m "feat: initial template scaffold

Complete AI-assisted development template:
- Frontend: Next.js App Router (Tailwind v4 + shadcn/ui)
- Backend: API server (framework set by /projectsetup)
- Pipeline: 12 agents, 10 prompts, 14+ instruction files
- Planning: 7-file feature system with two review phases
- DevOps: Docker, CI, husky, MCP server
- Docs: AI-README.md, STARTHERE.md, vscode-in-browser.md

Run /projectsetup to initialize for a specific project."

echo ""
echo "Git initialized successfully."
echo ""
echo "Next steps:"
echo "  1. cp .env.example .env.local"
echo "  2. Open in VS Code: code ."
echo "  3. Run /projectsetup in Copilot Chat"
