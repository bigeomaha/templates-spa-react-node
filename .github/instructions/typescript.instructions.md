---
applyTo: "**/*.{ts,tsx}"
---

## TypeScript conventions

Read full examples in .github/CONVENTIONS.md section 1.

### Variables and functions
```
Variables (data):    snake_case → user_id, is_active, max_retries
Booleans:            is_ / has_ / can_ prefix
Module constants:    UPPER_SNAKE → MAX_RETRIES
Functions:           camelCase
  Internal:          const arrow → const formatDate = (): string => {}
  Exported:          named → export function createUser(): Promise<IUser> {}
  Handlers:          on prefix → const onClick = (): void => {}
```

### Types
```
Interfaces:    I + PascalCase → IUserCreateInput
Type aliases:  PascalCase → ApiResponse<T>
Enums:         BANNED → use const + as const
Props:         I + PascalCase + Props → IUserCardProps
```

### Return types
All functions — internal and exported — must have
explicit return types. No exceptions.

### Imports
```
Order: Node built-ins → external packages → @/ aliases → relative
Type-only: always import type {} for type-only imports
Path aliases: always @/ for src/ files
```

### Switch statements
Every case must explicitly break, return, or throw.
Every switch must have a default case that throws.
No fall-through ever.

### Do not
- Use TypeScript any type
- Use default exports (except Next.js reserved files)
- Use relative imports outside the same folder
