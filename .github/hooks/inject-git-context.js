// .github/hooks/inject-git-context.js
// Non-blocking — injects git state into agent context at session start

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

try {
  const branch = execSync('git branch --show-current', { encoding: 'utf8' }).trim();
  const changed_files = execSync('git diff --name-only HEAD', { encoding: 'utf8' }).trim();
  const staged_files = execSync('git diff --name-only --staged', { encoding: 'utf8' }).trim();
  const last_commit = execSync('git log --oneline -1', { encoding: 'utf8' }).trim();

  const context = {
    branch,
    last_commit,
    changed_files: changed_files ? changed_files.split('\n').filter(Boolean) : [],
    staged_files:  staged_files  ? staged_files.split('\n').filter(Boolean)  : [],
  };

  const git_dir = path.join(process.cwd(), '.git');
  if (fs.existsSync(git_dir)) {
    fs.writeFileSync(
      path.join(git_dir, 'agent-context.json'),
      JSON.stringify(context, null, 2)
    );
  }
} catch {
  // Not a git repo or git not available — fail silently
}

process.exit(0);
