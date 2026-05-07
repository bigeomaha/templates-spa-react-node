// .github/scripts/ai-review.js
// Runs on CI (PR review) and locally (pre-push)
// Checks changed TypeScript files against CONVENTIONS.md
// Cost: ~$0.003 per run

const Anthropic = require('@anthropic-ai/sdk');
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const client = new Anthropic();

const getChangedFiles = () => {
  try {
    const base = process.env.GITHUB_BASE_REF || 'main';
    return execSync(`git diff --name-only origin/${base}...HEAD`, {
      encoding: 'utf8'
    }).trim().split('\n').filter(Boolean);
  } catch {
    try {
      return execSync('git diff --name-only HEAD~1', {
        encoding: 'utf8'
      }).trim().split('\n').filter(Boolean);
    } catch {
      return [];
    }
  }
};

const main = async () => {
  const changed_files = getChangedFiles()
    .filter(f => /\.(ts|tsx)$/.test(f))
    .filter(f => !f.includes('.test.'))
    .slice(0, 10);

  if (changed_files.length === 0) {
    console.log('AI review: no TypeScript files changed — skipping');
    process.exit(0);
  }

  console.log(`AI review: checking ${changed_files.length} files...`);

  const conventions = fs.readFileSync(
    path.join(__dirname, '../CONVENTIONS.md'), 'utf8'
  );

  const file_contents = changed_files
    .map(f => {
      try {
        const content = fs.readFileSync(f, 'utf8');
        return `\n\n### ${f}\n\`\`\`typescript\n${content}\n\`\`\``;
      } catch { return null; }
    })
    .filter(Boolean)
    .join('');

  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1000,
    messages: [{
      role: 'user',
      content: `Review these files against our coding conventions.
Check for violations only — do not suggest improvements beyond what conventions require.

## Conventions
${conventions}

## Changed files
${file_contents}

Format response as:
PASS — no violations found

OR:

ISSUES FOUND:
- [file]:[line] [violation description]

Maximum 10 issues. Be specific and actionable.`
    }]
  });

  const review = response.content[0].text;
  console.log('\nAI Review Results:\n');
  console.log(review);

  fs.writeFileSync('ai-review-output.md', `## AI Convention Review\n\n${review}\n`);

  if (review.includes('ISSUES FOUND')) {
    if (process.env.CI) {
      process.exit(0); // CI warns but does not block
    } else {
      process.exit(1); // local pre-push blocks
    }
  }

  process.exit(0);
};

main().catch(err => {
  console.error('AI review error:', err.message);
  process.exit(0); // never block CI on AI review errors
});
