---
applyTo: "features/**/*.feature.security"
---

## Feature security requirements

### Required flags block
```
FLAGS:
  APPROVED           = FALSE
  HAS_SENSITIVE_DATA = TRUE | FALSE
```

### Required sections (7 total)
1. Authentication — every endpoint → auth level (must match feature.apis)
2. Authorization — ownership checks, roles, self-operation rules
3. Input validation — every input → Zod schema reference
4. Data exposure — sensitive field audit, exclusions via select: {}
5. Attack surface — new endpoints, user content, uploads, SSRF
6. Secrets — new env vars → must be in .env.example
7. Package and SDK vulnerabilities — npm audit per new package

### Key rules
- Every feature.apis endpoint must appear in section 1
- Auth levels must match route folder paths exactly
- Ownership checks: service layer only, throw AppError FORBIDDEN
- Sensitive fields never returned: password_hash, tokens, *_secret
- HIGH/CRITICAL vulnerabilities = hard BLOCKER
- WARNING vulnerabilities = documented, does not block

### INVALID if:
- Any feature.apis endpoint not in authentication section
- Auth level doesn't match route folder
- Input without Zod schema
- HAS_SENSITIVE_DATA=TRUE but no exclusion documented
- New secrets not in .env.example
