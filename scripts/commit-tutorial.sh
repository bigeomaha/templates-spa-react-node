#!/bin/bash
# Commit tutorial + STARTHERE updates
set -e
cd "$(dirname "$0")/.."
git add tutorial/ STARTHERE.md scripts/install-tutorial.sh
git commit -m "docs: add interactive tutorial guide and update STARTHERE

- tutorial/vscode-ai-guide.html: full interactive guide (open in browser)
  Modules 1-7, template sections with pipeline diagram,
  patterns, FAQ, VS Code in browser reference
- STARTHERE.md: tutorial link added at top with section summary
- scripts/install-tutorial.sh: helper script"
echo "Committed."
