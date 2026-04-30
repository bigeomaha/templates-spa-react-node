# check-conventions skill

Checks a file against CONVENTIONS.md rules.

## Usage
```
Use the check-conventions skill on [file path]
```

## Checks
- Variables: snake_case (data), camelCase (callables)
- No default exports
- No TypeScript any
- Explicit return types on all functions
- Import order correct
- No hardcoded colors (semantic tokens only)
- No .delete() calls (use softDelete)
- No Prisma outside service files

## Output
```
PASS — conventions followed
  [file checked]

FAIL — [n] violations
  LINE [n]: [violation description]
```
