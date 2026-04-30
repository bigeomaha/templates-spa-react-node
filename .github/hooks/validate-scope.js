// .github/hooks/validate-scope.js
// Blocking hook — fires before create/file and edit/file
// Prevents agent from touching files outside active feature scope

const fs = require('fs');
const path = require('path');

const file_path = process.env.TOOL_INPUT_PATH || '';
const workspace = process.env.WORKSPACE_FOLDER || process.cwd();

// Always allowed regardless of scope
const ALWAYS_ALLOWED = [
  /\.github\//,
  /features\//,
  /docs\//,
  /CLAUDE\.md/,
  /README\.md/,
];

const is_always_allowed = ALWAYS_ALLOWED.some(p => p.test(file_path));
if (is_always_allowed) process.exit(0);

// Find active feature — most recently modified .feature.plan
const features_dir = path.join(workspace, 'features');
if (!fs.existsSync(features_dir)) process.exit(0);

let active_feature = null;
let latest_mtime = 0;

try {
  const feature_dirs = fs.readdirSync(features_dir)
    .filter(f => fs.statSync(path.join(features_dir, f)).isDirectory());

  feature_dirs.forEach(dir => {
    const plan = path.join(features_dir, dir, `${dir}.feature.plan`);
    if (fs.existsSync(plan)) {
      const mtime = fs.statSync(plan).mtimeMs;
      if (mtime > latest_mtime) {
        latest_mtime = mtime;
        active_feature = dir;
      }
    }
  });
} catch {
  process.exit(0);
}

if (!active_feature) process.exit(0);

// Read scope list from feature.plan
const plan_path = path.join(features_dir, active_feature, `${active_feature}.feature.plan`);
const plan_content = fs.readFileSync(plan_path, 'utf8');

const scope_match = plan_content.match(/## Scope[\s\S]*?\n([\s\S]*?)(?=\n##|\n---|\n#\s|$)/);
if (!scope_match) process.exit(0);

const scope_lines = scope_match[1]
  .split('\n')
  .filter(l => /^[+~-]\s/.test(l.trim()))
  .map(l => l.replace(/^[+~-]\s+/, '').trim());

const relative_path = path.relative(workspace, file_path);
const in_scope = scope_lines.some(scope_file =>
  relative_path === scope_file ||
  relative_path.endsWith(scope_file) ||
  scope_file.endsWith(relative_path)
);

if (!in_scope) {
  console.error(`SCOPE VIOLATION: File not in active feature scope.
File:    ${relative_path}
Feature: ${active_feature}

To fix: add this file to the scope list in
  features/${active_feature}/${active_feature}.feature.plan

Current scope:
${scope_lines.map(f => '  ' + f).join('\n')}`);
  process.exit(1);
}

process.exit(0);
