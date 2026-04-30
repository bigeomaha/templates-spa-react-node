---
applyTo: "backend/src/api/**"
---

## API route conventions

Read full examples in .github/CONVENTIONS.md section 3.

### File structure
```
<resource>.routes.ts     URL mapping only — no logic
<resource>.controller.ts request/response only — no business logic
```

### Auth — folder is the rule
```
api/public/       → no auth
api/protected/    → authMiddleware at router level
api/protected/me/ → authMiddleware, current user only
api/admin/        → authMiddleware + adminMiddleware
```
Never add auth checks inside a controller.
Wrong folder = the bug — move the file.

### Every controller function
1. Validate input with Zod using safeParse()
2. Return 400 if validation fails
3. Call service function
4. Return response with correct status code
5. Pass all errors to next(error)

### Response shape — always
```typescript
{ success: true, data: T }
{ success: false, error: { code, message, fields? } }
// Including 500 — always { success: false }
```

### Do not
- Put business logic in controllers
- Use parse() — always safeParse()
- Return raw upstream errors
- Add per-route auth — folder-level only
- Skip Zod validation
