#!/bin/bash
# Run this once from the project root to install the tutorial
# Usage: bash scripts/install-tutorial.sh

set -e
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJ_DIR="$(dirname "$SCRIPT_DIR")"
TUTORIAL_DIR="$PROJ_DIR/tutorial"

mkdir -p "$TUTORIAL_DIR"

echo "Tutorial directory: $TUTORIAL_DIR"
echo ""
echo "Next step: download vscode-ai-guide.html from Claude"
echo "and move it to: $TUTORIAL_DIR/vscode-ai-guide.html"
echo ""
echo "Or if you have it already:"
echo "  cp ~/Downloads/vscode-ai-guide.html $TUTORIAL_DIR/vscode-ai-guide.html"
