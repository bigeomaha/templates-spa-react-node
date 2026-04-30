// .github/hooks/auto-lint.js
// Non-blocking — lints .ts/.tsx files after every edit

const { execSync } = require('child_process');
const file_path = process.env.TOOL_RESULT_PATH || '';

if (!/\.(ts|tsx)$/.test(file_path)) process.exit(0);

const is_frontend = file_path.includes('/frontend/');
const is_backend = file_path.includes('/backend/');
if (!is_frontend && !is_backend) process.exit(0);

const prefix = is_frontend ? 'frontend' : 'backend';

try {
  execSync(
    `npm run lint --prefix ${prefix} -- --format compact ${file_path}`,
    { encoding: 'utf8', stdio: 'pipe' }
  );
} catch (error) {
  console.warn(`LINT ISSUES in ${file_path}:\n${error.stdout || error.message}\nResolve before CI.`);
}

process.exit(0); // non-blocking
