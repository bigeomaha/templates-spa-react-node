---
applyTo: "features/**/*.feature.data"
---

## Feature data requirements

### Required flags block
```
FLAGS:
  DB_CHANGES    = TRUE | FALSE
  APPROVED      = FALSE
  HAS_MIGRATION = TRUE | FALSE
```

If DB_CHANGES=FALSE: write "No database changes." No further sections.

### Required sections (when DB_CHANGES=TRUE)
1. Schema changes — new/modified models (follow CONVENTIONS.md model template)
2. Relations — FK with onDelete: Restrict, onUpdate: Cascade + index
3. Migration plan — name, command, ordered operations including triggers
4. Rollback plan — steps to undo every operation (required, no exceptions)
5. Query patterns — filter/order/select/pagination for each new query
6. Index requirements — every FK + filter field indexed
7. Seed data — dev/test seed needs
8. Cost and performance + contract impact

### Contract impact (section 8 addition)
For every existing file modified (~) in scope:
  Document: function changed, signature change, callers affected
  Breaking changes require explicit human approval before proceeding
  After any contract change: npm run test (ALL tests must pass)

### INVALID if:
- HAS_MIGRATION=TRUE but no rollback plan
- Any new model missing required fields (pk_id, timestamps, deleted_at)
- Any FK missing onDelete: Restrict
- Any query missing deleted_at: null filter
- Breaking change without human approval
