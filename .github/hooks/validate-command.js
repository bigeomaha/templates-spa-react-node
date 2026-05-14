// .github/hooks/validate-command.js
// Blocking hook — fires before every terminal/run tool call
// Prevents dangerous commands from executing

const BLOCKED_PATTERNS = [
  // Disallow starting app servers locally — container-first policy
  /npm\s+run\s+dev(\s|$)/,
  /npm\s+run\s+dev.*--prefix\s+(backend|frontend)/,
  /cd\s+(backend|frontend).*&&.*npm\s+run\s+dev/,
  /next\s+dev(\s|$)/,
  /ts-node-dev(\s|$)/,
  /^rm\s+-rf/,
  /^rm\s+.*--no-preserve-root/,
  /^rmdir/,
  /^mkfs/,
  /^dd\s+/,
  /git\s+(push\s+--force|reset\s+--hard|clean\s+-fd)/,
  /npm\s+uninstall/,
  /^sudo/,
  /^chmod\s+777/,
  /^chown/,
  /^curl\s+.*\|\s*(bash|sh|zsh)/,
  /^wget\s+.*\|\s*(bash|sh|zsh)/,
  /psql\s+.*(-c|--command)\s+.*(DROP|TRUNCATE|DELETE)/i,
  /prisma\s+migrate\s+reset\s+--force/,
  /echo\s+.*\$[A-Z_]*KEY/,
  /echo\s+.*\$[A-Z_]*SECRET/,
  /echo\s+.*\$[A-Z_]*PASSWORD/,
  /cat\s+\.env(?!\.example)/,
  /printenv/,
];

const ALLOWED_EXCEPTIONS = [
  /^npx\s+prisma/,
  /^npm\s+install\s+--prefix/,
  /^npm\s+run\s+(test|lint|typecheck|build)/,
  /^docker\s+compose\s+(up|down|build)(\s|$)/,
  /^git\s+(status|log|diff|branch|show|add|commit)/,
  /^make\s+/,
];

const command = process.env.TOOL_INPUT || "";

// Allow local dev when explicitly requested
const allowLocal = process.env.ALLOW_LOCAL_DEV === "1";

const blocked = !allowLocal && BLOCKED_PATTERNS.find((p) => p.test(command));
if (blocked) {
  console.error(`BLOCKED: Command matches dangerous pattern.
Command: ${command}
Pattern: ${blocked}
Reason: Container-first workflow. Use Docker Compose instead.\n\nSuggested commands:\n  docker compose up -d db backend frontend\n  docker compose down\n  docker compose build\n`);
  process.exit(1);
}

const is_allowed = ALLOWED_EXCEPTIONS.some((p) => p.test(command));
if (is_allowed) process.exit(0);

process.exit(0);
