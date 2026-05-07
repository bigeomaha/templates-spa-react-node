// .github/hooks/audit-log.js
// Non-blocking — records all agent actions to .git/agent-logs/

const fs = require('fs');
const path = require('path');

const log_dir = path.join(process.cwd(), '.git', 'agent-logs');
if (!fs.existsSync(log_dir)) {
  try { fs.mkdirSync(log_dir, { recursive: true }); } catch { process.exit(0); }
}

const entry = {
  timestamp:     new Date().toISOString(),
  agent:         process.env.AGENT_NAME || 'unknown',
  session_id:    process.env.SESSION_ID || 'unknown',
  tools_used:    JSON.parse(process.env.TOOLS_USED    || '[]'),
  files_changed: JSON.parse(process.env.FILES_CHANGED || '[]'),
  summary:       process.env.RESPONSE_SUMMARY || '',
};

const date = new Date().toISOString().split('T')[0];
const log_file = path.join(log_dir, `${date}.jsonl`);

try {
  fs.appendFileSync(log_file, JSON.stringify(entry) + '\n');
} catch {
  // Write failed — fail silently
}

process.exit(0);
